'use client';

import { useEffect, useRef, useState } from 'react';
import { cardDataUrl } from './art';
import { evaluate, type Card } from './cards';
import {
  ANTE,
  CHAMBERS,
  legal,
  other,
  PICK_MS,
  ROULETTE_MS,
  TURN_MS,
  type Action,
  type Seat,
  type SeatView,
} from './engine';
import { heartbeat, isMuted, play, setMuted, unlockAudio } from './audio';
import { GHOST, PRIMARY } from './screens';
import { createTableView, ROULETTE, type TableView } from './view3d';

// Màn bàn chơi: cảnh 3D (view3d.ts) phủ cả màn hình, phía trên là lớp giao diện: bảng tên hai bên
// (chip, khẩu súng còn mấy ổ, bộ bài đang có), tiền trên bàn, nút Tố / Theo / Úp, màn chọn lá lật,
// kết quả ván, hoạt cảnh bóp cò và kết thúc trận. Kết quả bóp cò hiện đúng lúc tiếng súng vang
// trong cảnh 3D (cảnh báo qua sfx), không tự đếm giờ riêng.

const money = (n: number) => n.toLocaleString('vi-VN');

function handName(cards: (Card | null)[]) {
  const known = cards.filter((c): c is Card => c !== null);
  return known.length ? evaluate(known).name : '';
}

/** Ổ xoay nhìn từ đầu nòng: sáu ổ, ổ đã bóp thoát thì gạch, ổ kế tiếp viền sáng. */
function Cylinder({ pulls, size = 34 }: { pulls: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" aria-hidden className="shrink-0">
      <circle r="19" fill="#26282c" stroke="#55585e" strokeWidth="1.5" />
      {Array.from({ length: CHAMBERS }, (_, k) => {
        const a = (k / CHAMBERS) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(a) * 11;
        const y = Math.sin(a) * 11;
        const spent = k < pulls;
        const next = k === pulls;
        return (
          <g key={k}>
            <circle
              cx={x}
              cy={y}
              r="5"
              fill={spent ? '#3a3c40' : '#0b0b0c'}
              stroke={next ? '#e8a33d' : 'none'}
              strokeWidth="1.6"
            />
            {spent && (
              <path
                d={`M${x - 3} ${y - 3}L${x + 3} ${y + 3}M${x + 3} ${y - 3}L${x - 3} ${y + 3}`}
                stroke="#7d8086"
                strokeWidth="1.3"
              />
            )}
          </g>
        );
      })}
      <circle r="3" fill="#55585e" />
    </svg>
  );
}

function Plate({
  name,
  chips,
  pulls,
  hand,
  said,
  acting,
  msLeft,
  total,
  offline,
  stamp,
}: {
  name: string;
  chips: number;
  pulls: number;
  hand: string;
  said: string | null;
  acting: boolean;
  msLeft: number;
  total: number;
  offline: boolean;
  stamp: number;
}) {
  const odds = CHAMBERS - pulls;
  return (
    <div
      className={`pointer-events-auto relative flex min-w-0 items-center gap-3 rounded-xl border bg-[rgba(11,8,7,0.8)] px-3 py-2 backdrop-blur-sm transition-colors ${
        acting ? 'border-[color:var(--xt-amber)]' : 'border-[color:var(--xt-line)]'
      }`}
    >
      <Cylinder pulls={pulls} />
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="flex items-center gap-2 truncate font-extrabold">
          {name}
          {offline && (
            <span className="rounded bg-[color:var(--xt-blood)] px-1.5 text-xs">mất mạng</span>
          )}
        </span>
        <span className="text-sm text-[color:var(--xt-muted)]">
          <b className="text-[color:var(--xt-cream)] tabular-nums">{money(chips)}</b> chip · súng 1/
          {odds}
        </span>
        {hand && (
          <span className="truncate text-sm font-bold text-[color:var(--xt-amber)]">{hand}</span>
        )}
      </div>
      {said && (
        <span
          key={said + stamp}
          className="xt-pop absolute -top-3 right-2 rounded-full bg-[color:var(--xt-cream)] px-2.5 py-0.5 text-xs font-extrabold text-[color:var(--xt-night)]"
        >
          {said}
        </span>
      )}
      {acting && msLeft > 0 && (
        <span className="absolute inset-x-2 -bottom-px h-0.5 overflow-hidden rounded">
          <span
            key={stamp}
            className="xt-timer block h-full origin-left bg-[color:var(--xt-amber)]"
            style={{
              ['--from' as string]: String(Math.min(1, msLeft / total)),
              animationDuration: `${msLeft}ms`,
            }}
          />
        </span>
      )}
    </div>
  );
}

function RaisePanel({
  cards,
  min,
  max,
  allIn,
  pot,
  onRaise,
  onCancel,
}: {
  /** Bài của mình, lá tẩy đứng đầu. */
  cards: (Card | null)[];
  min: number;
  max: number;
  allIn: boolean;
  pot: number;
  onRaise: (n: number) => void;
  onCancel: () => void;
}) {
  const [amount, setAmount] = useState(min);
  const presets = [
    { label: 'Ít nhất', n: min },
    { label: 'Nửa bàn', n: Math.round(pot / 2 / ANTE) * ANTE },
    { label: allIn ? 'Tố tất' : 'Cả bàn', n: max },
  ].filter((p, i, all) => p.n >= min && p.n <= max && all.findIndex((x) => x.n === p.n) === i);
  return (
    // Điện thoại: bảng nằm đè lên bài của mình trong cảnh 3D, nên vẽ lại bài ngay trong bảng; số chip
    // đã có trên nút Tố nên bỏ hàng tiêu đề cho bảng thấp bớt. Màn rộng: bảng dạt sang phải, không che.
    <div className="pointer-events-auto flex flex-col gap-2 rounded-xl border border-[color:var(--xt-line)] bg-[rgba(11,8,7,0.95)] p-3 md:gap-3">
      <div className="flex justify-center gap-1.5 md:hidden">
        {cards.map(
          (c, i) =>
            c && (
              // eslint-disable-next-line @next/next/no-img-element -- mặt bài vẽ tại chỗ (data URL)
              <img
                key={i}
                src={cardDataUrl(c)}
                alt=""
                className={`h-14 w-10 rounded ${i === 0 ? 'mr-2' : ''}`}
              />
            ),
        )}
      </div>
      <div className="hidden items-baseline justify-between md:flex">
        <span className="font-bold text-[color:var(--xt-muted)]">Tố thêm</span>
        <span className="xt-display text-3xl tabular-nums text-[color:var(--xt-amber)]">
          {money(amount)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={ANTE}
        value={amount}
        onChange={(e) => setAmount(Math.min(max, Number(e.target.value)))}
        className="w-full accent-[color:var(--xt-amber)]"
        aria-label="Số chip tố thêm"
      />
      <div className="flex gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`${GHOST} min-h-10 flex-1 px-2 text-sm`}
            onClick={() => setAmount(p.n)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="button" className={`${GHOST} flex-1`} onClick={onCancel}>
          Thôi
        </button>
        <button type="button" className={`${PRIMARY} flex-[2]`} onClick={() => onRaise(amount)}>
          {allIn && amount === max ? 'Tố tất' : `Tố ${money(amount)}`}
        </button>
      </div>
    </div>
  );
}

export function TableScreen({
  view,
  code,
  onPick,
  onAct,
  onRematch,
  onLeave,
}: {
  view: SeatView;
  code: string;
  onPick: (index: number) => void;
  onAct: (a: Action) => void;
  /** Chỉ chủ bàn mở được trận mới. */
  onRematch?: () => void;
  onLeave: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tableRef = useRef<TableView | null>(null);
  const [shot, setShot] = useState<'bang' | 'click' | null>(null);
  const [raising, setRaising] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [tension, setTension] = useState(false);

  const me = view.you;
  const op: Seat = other(me);
  const h = view.hand;
  const r = view.roulette;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const table = createTableView(canvas, (s) => {
      play(s);
      if (s === 'bang' || s === 'click') setShot(s);
    });
    tableRef.current = table;
    const fit = () => table.resize(canvas.clientWidth, canvas.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      table.dispose();
      tableRef.current = null;
    };
  }, []);

  useEffect(() => {
    tableRef.current?.update(view);
  }, [view]);

  // Kết quả bóp cò chỉ hiện trong màn bóp cò đó; sang màn khác thì xoá. Lúc súng kề đầu mình: tim đập.
  const rouletteKey = r ? `${view.handNo}-${r.seat}-${r.pull}` : '';
  useEffect(() => {
    setShot(null);
    if (!r || r.seat !== me) return;
    const elapsed = ROULETTE_MS - view.msLeft;
    let stop = () => {};
    const on = setTimeout(
      () => {
        setTension(true);
        stop = heartbeat();
      },
      Math.max(0, ROULETTE.lift - elapsed),
    );
    const off = setTimeout(
      () => {
        setTension(false);
        stop();
      },
      Math.max(0, ROULETTE.trigger - elapsed),
    );
    return () => {
      clearTimeout(on);
      clearTimeout(off);
      setTension(false);
      stop();
    };
    // Chỉ chạy lại khi sang một lần bóp khác.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rouletteKey]);

  useEffect(() => setRaising(false), [view.seq]);

  const L = legal(view, me);
  const myTurn = view.phase === 'bet' && h?.toAct === me;
  const pot = h ? h.pot + h.bets[0] + h.bets[1] : 0;
  const names = [view.players[0].name, view.players[1].name];
  const plate = (s: Seat) => ({
    name: s === me ? `${names[s]} (bạn)` : names[s]!,
    chips: view.players[s].chips,
    pulls: view.players[s].gun.pulls,
    // Bài đối thủ đã che lá tẩy (null) nên chỉ tính phần ngửa, tới lúc lật bài.
    hand: h && view.phase !== 'pick' ? handName(h.cards[s]) : '',
    said: h?.said[s] ?? null,
    acting:
      (view.phase === 'bet' && h?.toAct === s) || (view.phase === 'pick' && h?.picked[s] === null),
    msLeft: view.msLeft,
    total: view.phase === 'pick' ? PICK_MS : TURN_MS,
    offline: !view.players[s].connected,
    stamp: view.seq,
  });

  const winnerName = h?.winner != null ? (h.winner === me ? 'Bạn' : names[h.winner]) : '';
  const loserSeat = h?.winner != null ? other(h.winner) : null;

  return (
    <div
      className="fixed inset-0 z-30 overflow-hidden bg-[color:var(--xt-night)] select-none"
      onPointerDown={unlockAudio}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      {/* Lớp tối dần, đỏ ở mép khi súng kề đầu mình; chớp trắng rồi tối hẳn nếu trúng đạn. */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${tension ? 'xt-pulse opacity-100' : 'opacity-0'}`}
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 35%, rgba(90,0,10,0.85) 100%)',
        }}
      />
      {shot === 'bang' && r?.seat === me && (
        <>
          <div className="xt-whiteout pointer-events-none absolute inset-0 bg-white" />
          <div className="xt-blackout pointer-events-none absolute inset-0 bg-[#120203]" />
        </>
      )}

      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-3xl flex-col justify-between px-3 md:max-w-none md:px-6 pt-[max(8px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-2">
          <div className="pointer-events-auto flex items-center justify-between">
            <button
              type="button"
              onClick={onLeave}
              className="min-h-11 rounded-lg px-2 text-sm font-bold text-[color:var(--xt-muted)] hover:text-[color:var(--xt-cream)]"
            >
              ← Rời bàn
            </button>
            <span className="font-mono text-sm font-bold tracking-[0.2em] text-[color:var(--xt-muted)]">
              {code}
            </span>
            <button
              type="button"
              aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
              onClick={() => {
                setMuted(!muted);
                setMutedState(!muted);
              }}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[color:var(--xt-muted)] hover:text-[color:var(--xt-cream)]"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
                {muted ? (
                  <path d="M17 9l5 6M22 9l-5 6" />
                ) : (
                  <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />
                )}
              </svg>
            </button>
          </div>
          {/* Màn rộng: bảng tên dạt về góc trái để không che mặt đối thủ và bài trên bàn. */}
          <div className="flex justify-center md:justify-start">
            <Plate {...plate(op)} />
          </div>
          {view.phase === 'roulette' && r && (
            <p className="self-center rounded-xl bg-black/55 px-4 py-2 font-bold backdrop-blur-sm md:self-start">
              {r.seat === me ? 'Bạn' : names[r.seat]} {r.reason === 'broke' ? 'hết chip,' : ''} bóp
              cò lần {r.pull} · trúng 1/{CHAMBERS - r.pull + 1}
            </p>
          )}
          {pot > 0 && view.phase !== 'roulette' && (
            <p className="self-center rounded-full bg-black/50 px-3 py-1 text-sm font-bold md:self-start">
              Tiền bàn{' '}
              <span className="tabular-nums text-[color:var(--xt-amber)]">{money(pot)}</span>
            </p>
          )}
        </div>

        {/* Giữa màn: bóp cò và kết thúc trận. Kết quả ván nằm dưới, để không che bài hai bên. */}
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          {view.phase === 'roulette' && r && (
            <div className="flex flex-col items-center gap-2">
              {shot === 'click' && (
                <p className="xt-slam xt-display text-6xl text-[color:var(--xt-cream)]">TẠCH!</p>
              )}
              {shot === 'click' && (
                <p className="xt-pop font-extrabold text-[color:var(--xt-amber)]">Thoát chết</p>
              )}
              {shot === 'bang' && (
                <p className="xt-slam xt-display relative text-6xl text-[color:var(--xt-blood-bright)] sm:text-7xl">
                  ĐOÀNG!
                </p>
              )}
            </div>
          )}
          {view.phase === 'over' && (
            <div className="xt-pop pointer-events-auto relative flex flex-col items-center gap-3 rounded-2xl border border-[color:var(--xt-line)] bg-[rgba(11,8,7,0.92)] px-6 py-5">
              <p className="xt-display text-4xl sm:text-5xl">
                {view.winner === me ? 'Bạn thắng trận' : 'Bạn đã gục'}
              </p>
              <p className="font-bold text-[color:var(--xt-muted)]">
                {view.winner === me
                  ? `${names[op]} trúng đạn sau ${view.handNo} ván.`
                  : `Viên đạn nằm đúng ổ. ${names[op]} thắng sau ${view.handNo} ván.`}
              </p>
              <div className="flex gap-2">
                {onRematch ? (
                  <button type="button" className={PRIMARY} onClick={onRematch}>
                    Đấu trận mới
                  </button>
                ) : (
                  <p className="self-center text-sm font-bold text-[color:var(--xt-muted)]">
                    Chờ chủ bàn mở trận mới…
                  </p>
                )}
                <button type="button" className={GHOST} onClick={onLeave}>
                  Rời bàn
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {view.phase === 'reveal' && h && h.winner != null && (
            <div className="xt-pop self-center rounded-xl bg-black/60 px-5 py-3 text-center backdrop-blur-sm md:self-end">
              <p className="xt-display text-3xl">
                {winnerName} ăn <span className="text-[color:var(--xt-amber)]">{money(h.won)}</span>
              </p>
              <p className="font-bold text-[color:var(--xt-muted)]">
                {h.showdown
                  ? `${handName(h.cards[h.winner])} thắng ${handName(h.cards[loserSeat!])}`
                  : `${loserSeat === me ? 'Bạn' : names[loserSeat!]} úp bỏ`}
              </p>
              {h.showdown && (
                <p className="mt-1 font-extrabold text-[color:var(--xt-blood-bright)]">
                  {loserSeat === me ? 'Bạn phải bóp cò…' : `${names[loserSeat!]} phải bóp cò…`}
                </p>
              )}
            </div>
          )}
          {view.phase === 'pick' && h && (
            <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-xl bg-black/60 p-3 backdrop-blur-sm">
              {h.picked[me] === null ? (
                <>
                  <p className="font-bold">Chọn lá lật ngửa — lá còn lại làm tẩy</p>
                  <div className="flex gap-3">
                    {h.cards[me].map(
                      (c, i) =>
                        c && (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onPick(i)}
                            className="rounded-lg ring-[color:var(--xt-amber)] transition hover:-translate-y-1 hover:ring-4 focus-visible:ring-4 active:scale-95"
                            aria-label={`Lật lá ${i + 1}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element -- mặt bài vẽ tại chỗ (data URL) */}
                            <img src={cardDataUrl(c)} alt="" className="h-28 w-20 rounded-lg" />
                          </button>
                        ),
                    )}
                  </div>
                </>
              ) : (
                <p className="font-bold text-[color:var(--xt-muted)]">Chờ {names[op]} chọn lá…</p>
              )}
            </div>
          )}

          {myTurn && raising && L.raiseMax > 0 && (
            <div className="md:ml-auto md:w-96">
              <RaisePanel
                cards={h!.cards[me]}
                min={L.raiseMin}
                max={L.raiseMax}
                allIn={L.allIn}
                pot={pot}
                onCancel={() => setRaising(false)}
                onRaise={(amount) => {
                  setRaising(false);
                  onAct({ k: 'raise', amount });
                }}
              />
            </div>
          )}
          {myTurn && !raising && (
            // Điện thoại: mỗi nút chỉ rộng một phần ba màn, px-5 làm "Không tố" xuống dòng. Phải dùng
            // max-md:px-2 vì px-2 thường đứng trước px-5 trong CSS nên không đè được.
            <div className="pointer-events-auto grid grid-cols-3 gap-2 md:ml-auto md:w-[28rem]">
              <button
                type="button"
                className={`${GHOST} border-[color:var(--xt-blood)] bg-black/50 max-md:px-2`}
                onClick={() => onAct({ k: 'fold' })}
              >
                Úp bỏ
              </button>
              {L.check ? (
                <button
                  type="button"
                  className={`${GHOST} bg-black/50 max-md:px-2`}
                  onClick={() => onAct({ k: 'check' })}
                >
                  Không tố
                </button>
              ) : (
                <button
                  type="button"
                  className={`${GHOST} bg-black/50 max-md:px-2`}
                  onClick={() => onAct({ k: 'call' })}
                >
                  Theo {money(L.call)}
                </button>
              )}
              <button
                type="button"
                className={`${PRIMARY} max-md:px-2`}
                disabled={L.raiseMax <= 0}
                onClick={() => setRaising(true)}
              >
                {L.allIn ? 'Tố / Tố tất' : 'Tố'}
              </button>
            </div>
          )}
          {view.phase === 'bet' && !myTurn && (
            <p className="self-center rounded-full bg-black/50 px-3 py-1 text-sm font-bold text-[color:var(--xt-muted)] md:self-end">
              {names[op]} đang tính…
            </p>
          )}
          <div className="flex justify-center md:justify-start">
            <Plate {...plate(me)} />
          </div>
        </div>
      </div>
    </div>
  );
}
