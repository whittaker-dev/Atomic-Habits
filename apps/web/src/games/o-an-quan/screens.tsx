'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setMuted, loadMuted, sfx, unlockAudio } from './audio';
import {
  IconBack,
  IconBook,
  IconHome,
  IconMenu,
  IconMinus,
  IconPlus,
  IconRecenter,
  IconRestart,
  IconSound,
  IconSow,
} from './icons';
import {
  CELLS,
  QUAN_NON_MIN,
  isQuanCell,
  legalCells,
  move,
  owner,
  score,
  winner,
  type Dir,
  type Match,
  type Options,
  type Seat,
  type Step,
} from './rules';
import { DISPLAY, SEAT } from './theme';
import {
  arrowAnchor,
  countAnchor,
  type BoardView,
  type Counts,
  type Insets,
  type Label,
} from './view3d';

// Các màn của Ô Ăn Quan: màn vào game (biển gỗ, tên hai người, luật quan non) và ván chơi đặt máy
// giữa hai người. Ván chơi bày theo chiều dài màn hình: máy dọc thì cả lớp giao diện xoay 90°, người
// A ngồi mép trái, người B mép phải; máy ngang thì A ở dưới, B ở trên. Chữ của ai quay về phía người đó.

export function Plank({
  children,
  className = '',
  as: As = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'header';
}) {
  return <As className={`oq-plank ${className}`}>{children}</As>;
}

export function WoodButton({
  children,
  onClick,
  disabled,
  big,
  label,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  big?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`oq-plank oq-press inline-flex items-center justify-center gap-2 font-bold disabled:opacity-50 ${
        big ? `${DISPLAY} min-h-[60px] px-7 text-[24px]` : 'min-h-12 px-4 text-[16px]'
      } oq-carve ${className}`}
    >
      {children}
    </button>
  );
}

const cleanName = (s: string) => s.replace(/\s+/g, ' ').slice(0, 14);
const shown = (names: [string, string], seat: Seat) =>
  names[seat].trim() || (seat === 0 ? 'Bên Đỏ' : 'Bên Xanh');

// ---------------------------------------------------------------------------
// Màn vào game
// ---------------------------------------------------------------------------

export function HomeScreen({
  view,
  names,
  setNames,
  opts,
  setOpts,
  saved,
  onStart,
  onResume,
  onGuide,
}: {
  view: BoardView | null;
  names: [string, string];
  setNames: (n: [string, string]) => void;
  opts: Options;
  setOpts: (o: Options) => void;
  saved: Match | null;
  onStart: () => void;
  onResume: () => void;
  onGuide: () => void;
}) {
  const sign = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [confirm, setConfirm] = useState(false);
  const ongoing = !!saved && !saved.over;

  // Cảnh nằm giữa tấm biển và bảng gỗ: đo hai khối để camera chừa đúng chỗ.
  useLayoutEffect(() => {
    if (!view) return;
    const fit = () => {
      const top = (sign.current?.getBoundingClientRect().bottom ?? 0) + 4;
      const bottom = window.innerHeight - (card.current?.getBoundingClientRect().top ?? 0) + 4;
      view.setPose('home', window.innerHeight > window.innerWidth, {
        top,
        bottom,
        left: 8,
        right: 8,
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (card.current) ro.observe(card.current);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [view, saved]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col">
      <div ref={sign} className="pointer-events-auto flex flex-col items-center gap-2 px-4 pt-3">
        <div className="flex w-full max-w-[520px] items-center justify-between">
          <Link
            href="/games"
            className="oq-plank oq-press oq-carve inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[14px] font-bold"
          >
            <IconBack className="h-5 w-5" /> Games
          </Link>
          <button
            type="button"
            onClick={onGuide}
            className="oq-plank oq-press oq-carve inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-bold"
          >
            <IconBook className="h-5 w-5" /> Cẩm nang
          </button>
        </div>
        <div className="oq-sign-wrap">
          <Plank as="header" className="oq-sign px-9 pb-3 pt-4 text-center">
            <h1 className={`${DISPLAY} oq-engrave text-[46px] leading-none sm:text-[58px]`}>
              Ô Ăn Quan
            </h1>
          </Plank>
        </div>
      </div>

      <div className="flex-1" />

      <div
        ref={card}
        className="pointer-events-auto mx-auto w-full max-w-[520px] px-3 pb-[max(12px,env(safe-area-inset-bottom))]"
      >
        <Plank as="section" className="flex flex-col gap-3 p-4">
          <p className="oq-carve text-[15px] font-bold leading-snug">
            Hai người, một máy. Đặt máy nằm giữa, mỗi người ngồi một bên.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {([0, 1] as const).map((seat) => (
              <label key={seat} className="flex min-w-0 flex-col gap-1">
                <span className="oq-carve text-[13px] font-bold">
                  {seat === 0 ? 'Bên Đỏ' : 'Bên Xanh'}
                </span>
                <span className="flex items-center gap-2 rounded-[12px] bg-[rgb(255_244_220/.85)] px-2 shadow-[inset_0_2px_4px_rgb(90_50_20/.25)]">
                  <span
                    aria-hidden
                    className="h-4 w-4 shrink-0 rounded-full shadow-[inset_0_-2px_0_rgb(0_0_0/.25)]"
                    style={{ background: SEAT[seat].color }}
                  />
                  <input
                    value={names[seat]}
                    onChange={(e) => {
                      const n: [string, string] = [...names];
                      n[seat] = cleanName(e.target.value);
                      setNames(n);
                    }}
                    placeholder={seat === 0 ? 'Tên bên đỏ' : 'Tên bên xanh'}
                    maxLength={14}
                    autoComplete="off"
                    className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] font-bold text-[color:var(--oq-carve)] outline-none placeholder:text-[color:var(--oq-rim)]"
                  />
                </span>
              </label>
            ))}
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-[12px] bg-[rgb(255_244_220/.5)] p-2.5">
            <input
              type="checkbox"
              checked={opts.quanNon}
              onChange={(e) => setOpts({ ...opts, quanNon: e.target.checked })}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-[color:var(--oq-woodDeep)] shadow-[inset_0_2px_4px_rgb(50_25_5/.55)] transition-colors peer-checked:bg-[color:var(--oq-red)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color:var(--oq-carve)] after:absolute after:left-0.5 after:top-0.5 after:h-6 after:w-6 after:rounded-full after:border-2 after:border-[color:var(--oq-rim)] after:bg-[radial-gradient(circle_at_35%_30%,#f0c48a,#c98a4b_70%)] after:shadow-[0_2px_3px_rgb(40_20_5/.5)] after:transition-transform peer-checked:after:translate-x-5"
            />
            <span className="flex flex-col">
              <span className="oq-carve text-[15px] font-bold">Luật quan non</span>
              <span className="text-[13px] font-semibold leading-snug text-[color:rgb(91_50_20/.85)]">
                Ô quan còn dưới {QUAN_NON_MIN} dân thì chưa ăn được quan.
              </span>
            </span>
          </label>
          {/* Đang có ván dở thì "Ván mới" phải hỏi lại, như trong menu ván chơi: bấm nhầm là mất ván. */}
          {confirm ? (
            <div className="flex flex-col items-center gap-2 pt-1 text-center">
              <span className="oq-carve text-[15px] font-bold">Bỏ ván dở, chơi lại từ đầu?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirm(false);
                    onStart();
                  }}
                  className="oq-press min-h-12 rounded-[12px] bg-[color:var(--oq-red)] px-5 font-bold text-white"
                >
                  Bỏ ván dở
                </button>
                <WoodButton onClick={() => setConfirm(false)}>Thôi</WoodButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {ongoing && <WoodButton onClick={onResume}>Chơi tiếp ván dở</WoodButton>}
              <WoodButton big onClick={() => (ongoing ? setConfirm(true) : onStart())}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
                  <path d="M8 5.5v13l10-6.5z" fill="currentColor" />
                </svg>
                {ongoing ? 'Ván mới' : 'Bắt đầu'}
              </WoodButton>
            </div>
          )}
        </Plank>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ván chơi
// ---------------------------------------------------------------------------

/** Chiều cao thanh thông tin: gọn trên điện thoại cho bàn to, lớn hơn trên màn rộng cho dễ đọc. */
const PANEL = { small: 54, big: 74 };
const RAIL = 60;

function useScreen() {
  const [s, setS] = useState({ w: 390, h: 844 });
  useEffect(() => {
    const on = () => setS({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return { ...s, portrait: s.h > s.w };
}

const STOP_TEXT: Record<'quan' | 'hai-o-trong' | 'quan-non', string> = {
  quan: 'Gặp ô quan, hết lượt.',
  'hai-o-trong': 'Hai ô trống liền nhau, hết lượt.',
  'quan-non': 'Quan non, chưa ăn được. Hết lượt.',
};

export function MatchScreen({
  view,
  match,
  setMatch,
  tapRef,
  onHome,
  onGuide,
  onRestart,
}: {
  view: BoardView;
  match: Match;
  setMatch: (m: Match) => void;
  tapRef: React.MutableRefObject<(cell: number | null) => void>;
  onHome: () => void;
  onGuide: () => void;
  onRestart: () => void;
}) {
  const screen = useScreen();
  const [counts, setCounts] = useState<Counts>(() => view.counts());
  const [busy, setBusy] = useState(false);
  // Người đang rải: ván đã tính xong (đã đổi lượt) được lưu ngay, nhưng trong lúc diễn thì giao diện
  // vẫn coi là lượt của người vừa đi.
  const [mover, setMover] = useState<Seat | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [note, setNote] = useState<{ seat: Seat; text: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [muted, setMutedState] = useState(false);
  useEffect(() => setMutedState(loadMuted()), []);

  // Ván mở ra (hoặc F5): xếp sỏi đúng chỗ, không diễn.
  useEffect(() => {
    view.reset(match);
    setCounts(view.counts());
    // Ván mới không mang theo lời nhắc, ô đang chọn hay menu của ván trước.
    setNote(null);
    setSelected(null);
    setMenu(false);
    setConfirm(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ xếp lại khi đổi sang ván khác
  }, [view, match.first, match.names[0], match.names[1]]);

  // Màn rộng (cạnh ngắn từ 600px, như máy tính bảng, laptop): thanh và số đếm to hơn.
  const big = Math.min(screen.w, screen.h) >= 600;
  const panel = big ? PANEL.big : PANEL.small;
  const insets: Insets = screen.portrait
    ? { left: panel + 8, right: panel + 8, top: RAIL, bottom: 8 }
    : { top: panel + 8, bottom: panel + 8, left: RAIL, right: 8 };
  const insetKey = JSON.stringify(insets);
  useEffect(() => {
    view.setPose('play', screen.portrait, insets);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `insets` đi theo insetKey
  }, [view, screen.portrait, insetKey, screen.w, screen.h]);

  const legal = useMemo(() => (busy ? [] : legalCells(match)), [busy, match]);

  useEffect(() => {
    view.setHighlight(legal, match.over || busy ? null : match.turn, selected);
  }, [view, legal, match.turn, match.over, busy, selected]);

  tapRef.current = (cell) => {
    unlockAudio();
    if (busy) {
      view.setSpeed(4);
      return;
    }
    setMenu(false);
    if (cell !== null && legal.includes(cell)) setSelected(cell === selected ? null : cell);
    else setSelected(null);
  };

  const sow = async (dir: Dir) => {
    if (selected === null || busy) return;
    unlockAudio();
    const r = move(match, selected, dir);
    if (!r.ok) {
      setNote({ seat: match.turn, text: r.reason });
      return;
    }
    const mover = match.turn;
    setSelected(null);
    setMover(mover);
    setBusy(true);
    setNote(null);
    // Lưu ván đã tính xong trước khi diễn: F5 giữa chừng vẫn vào đúng ván.
    setMatch(r.match);
    const name = (s: Seat) => shown(match.names, s);
    await view.play(r.steps, (s: Step) => {
      setCounts(view.counts());
      if (s.k === 'pick') sfx.pick();
      else if (s.k === 'drop') sfx.drop();
      else if (s.k === 'capture') {
        sfx.capture();
        setNote({
          seat: mover,
          text: `${name(mover)} ăn ${s.dan} dân${s.quan ? ' và 1 quan' : ''}.`,
        });
      } else if (s.k === 'stop') {
        sfx.stop();
        setNote((n) => (n && n.seat === mover ? n : { seat: mover, text: STOP_TEXT[s.why] }));
      } else if (s.k === 'seed')
        setNote({
          seat: s.seat,
          text:
            s.borrowed > 0
              ? `Hết dân trên hàng: rải 5 dân, vay ${name((1 - s.seat) as Seat)} ${s.borrowed}.`
              : 'Hết dân trên hàng: lấy 5 dân đã ăn rải ra.',
        });
    });
    view.setSpeed(1);
    setCounts(view.counts());
    setBusy(false);
    setMover(null);
    if (r.match.over) sfx.win();
  };

  // ---------------------------------------------------------------- nhãn bám theo cảnh

  const base = screen.portrait ? 90 : 0;
  const turnOf = (cell: number) => (isQuanCell(cell) ? base : base + (owner(cell) === 1 ? 180 : 0));

  const countEls = useRef<(HTMLSpanElement | null)[]>([]);
  const arrowEls = useRef<(HTMLSpanElement | null)[]>([null, null]);
  const labels = useRef<Label[]>([]);
  useEffect(() => {
    const all: Label[] = [];
    countEls.current.forEach((el, c) => {
      if (!el) return;
      const l = view.label(el);
      l.move(countAnchor(c));
      all.push(l);
    });
    labels.current = all;
    return () => all.forEach((l) => l.remove());
  }, [view]);
  const arrowLabels = useRef<Label[]>([]);
  useEffect(() => {
    const ls = arrowEls.current
      .map((el) => (el ? view.label(el) : null))
      .filter(Boolean) as Label[];
    arrowLabels.current = ls;
    return () => ls.forEach((l) => l.remove());
  }, [view]);
  useEffect(() => {
    arrowLabels.current[0]?.move(selected === null ? null : arrowAnchor(selected, 'left'));
    arrowLabels.current[1]?.move(selected === null ? null : arrowAnchor(selected, 'right'));
  }, [selected]);

  // ---------------------------------------------------------------- lớp giao diện xoay theo máy

  const stageW = screen.portrait ? screen.h : screen.w;
  const stageH = screen.portrait ? screen.w : screen.h;
  const stageStyle = screen.portrait
    ? {
        width: stageW,
        height: stageH,
        left: screen.w,
        top: 0,
        transform: 'rotate(90deg)',
        transformOrigin: 'top left',
      }
    : { width: stageW, height: stageH, left: 0, top: 0 };

  const win = winner(match);

  return (
    <>
      {/* Số đếm từng ô và hai nút hướng rải: không nằm trong lớp xoay, mỗi nhãn tự xoay về chủ hàng. */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden={false}>
        {Array.from({ length: CELLS }, (_, c) => {
          const quan = isQuanCell(c);
          const dim = selected !== null && c !== selected;
          return (
            <span
              key={c}
              ref={(el) => void (countEls.current[c] = el)}
              className="invisible absolute left-0 top-0"
            >
              <span
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 transition-opacity duration-200 ${DISPLAY} ${big ? 'text-[22px]' : 'text-[17px]'} leading-none ${
                  dim
                    ? 'oq-token oq-token-dim'
                    : counts.dan[c]
                      ? 'oq-token'
                      : 'oq-token oq-token-empty'
                }`}
                style={{ transform: `rotate(${turnOf(c)}deg)` }}
                aria-label={`Ô ${c}: ${counts.dan[c]} dân${quan && counts.quan[c === 0 ? 0 : 1] ? ', còn quan' : ''}`}
              >
                {quan && counts.quan[c === 0 ? 0 : 1] && (
                  <span aria-hidden className="h-2.5 w-3 rounded-full bg-[color:var(--oq-quan)]" />
                )}
                {counts.dan[c]}
              </span>
            </span>
          );
        })}
        {(['left', 'right'] as const).map((side, i) => {
          const seat = selected === null ? match.turn : (owner(selected) ?? 0);
          return (
            <span
              key={side}
              ref={(el) => void (arrowEls.current[i] = el)}
              className="invisible absolute left-0 top-0"
            >
              <span className="block" style={{ transform: `rotate(${turnOf(selected ?? 1)}deg)` }}>
                <button
                  type="button"
                  onClick={() => void sow(side === 'left' ? -1 : 1)}
                  aria-label={side === 'left' ? 'Rải sang trái' : 'Rải sang phải'}
                  className="oq-plank oq-press pointer-events-auto grid h-12 w-14 place-items-center rounded-full"
                  style={{ borderColor: SEAT[seat].deep, color: SEAT[seat].color }}
                >
                  <IconSow className={`h-7 w-7 ${side === 'left' ? '-scale-x-100' : ''}`} />
                </button>
              </span>
            </span>
          );
        })}
      </div>

      <div className="pointer-events-none fixed z-20" style={stageStyle}>
        {([1, 0] as const).map((seat) => (
          <SeatPanel
            key={seat}
            seat={seat}
            match={match}
            turn={busy && mover !== null ? mover : match.turn}
            counts={counts}
            busy={busy}
            picking={selected !== null && match.turn === seat}
            big={big}
            note={note?.seat === seat ? note.text : null}
          />
        ))}

        <div
          className="pointer-events-auto absolute flex flex-col items-center gap-2"
          style={{ left: 8, top: '50%', transform: 'translateY(-50%)' }}
        >
          <RoundButton label="Menu" onClick={() => setMenu((m) => !m)}>
            <IconMenu className="h-6 w-6" />
          </RoundButton>
          <RoundButton label="Phóng to" onClick={() => view.zoom(1)}>
            <IconPlus className="h-5 w-5" />
          </RoundButton>
          <RoundButton label="Thu nhỏ" onClick={() => view.zoom(-1)}>
            <IconMinus className="h-5 w-5" />
          </RoundButton>
          <RoundButton label="Về góc nhìn ban đầu" onClick={() => view.recenter()}>
            <IconRecenter className="h-5 w-5" />
          </RoundButton>
        </div>

        {menu && (
          <div
            className="pointer-events-auto absolute"
            style={{ left: RAIL + 8, top: '50%', transform: 'translateY(-50%)' }}
          >
            <Plank className="flex w-[240px] flex-col gap-1.5 p-3">
              <MenuItem
                icon={<IconBook className="h-5 w-5" />}
                onClick={() => {
                  setMenu(false);
                  onGuide();
                }}
              >
                Cẩm nang
              </MenuItem>
              <MenuItem
                icon={<IconSound off={muted} className="h-5 w-5" />}
                onClick={() => {
                  unlockAudio();
                  setMuted(!muted);
                  setMutedState(!muted);
                }}
              >
                {muted ? 'Bật tiếng' : 'Tắt tiếng'}
              </MenuItem>
              <MenuItem icon={<IconHome className="h-5 w-5" />} onClick={onHome}>
                Về màn đầu (giữ ván)
              </MenuItem>
              {/* Ván mới đứng riêng, cách xa các mục khác, và phải xác nhận: bấm nhầm là mất ván. */}
              <div className="mt-3 border-t-2 border-dashed border-[color:rgb(91_50_20/.35)] pt-3">
                {confirm ? (
                  <div className="flex flex-col gap-2">
                    <span className="oq-carve text-[14px] font-bold">
                      Bỏ ván này, chơi lại từ đầu?
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirm(false);
                          setMenu(false);
                          onRestart();
                        }}
                        className="oq-press min-h-11 flex-1 rounded-[12px] bg-[color:var(--oq-red)] font-bold text-white"
                      >
                        Bỏ ván
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirm(false)}
                        className="oq-press oq-carve min-h-11 flex-1 rounded-[12px] bg-[rgb(255_244_220/.8)] font-bold"
                      >
                        Thôi
                      </button>
                    </div>
                  </div>
                ) : (
                  <MenuItem
                    icon={<IconRestart className="h-5 w-5" />}
                    onClick={() => setConfirm(true)}
                  >
                    Ván mới
                  </MenuItem>
                )}
              </div>
            </Plank>
          </div>
        )}

        {match.over && !busy && (
          <div className="pointer-events-auto absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Plank className="flex w-[300px] flex-col items-center gap-3 p-5 text-center">
              <h2 className={`${DISPLAY} oq-carve text-[30px] leading-tight`}>
                {win === 'hoa' ? 'Hoà!' : `${shown(match.names, win ?? 0)} thắng!`}
              </h2>
              <p className="oq-carve text-[15px] font-bold">
                {shown(match.names, 0)} {score(match, 0)} · {shown(match.names, 1)}{' '}
                {score(match, 1)}
              </p>
              <div className="flex gap-2">
                <WoodButton onClick={onRestart}>Ván mới</WoodButton>
                <WoodButton onClick={onHome}>Về màn đầu</WoodButton>
              </div>
            </Plank>
          </div>
        )}
      </div>
    </>
  );
}

function SeatPanel({
  big,
  seat,
  match,
  turn,
  counts,
  busy,
  picking,
  note,
}: {
  big: boolean;
  seat: Seat;
  match: Match;
  turn: Seat;
  counts: Counts;
  busy: boolean;
  picking: boolean;
  note: string | null;
}) {
  const me = shown(match.names, seat);
  const other = shown(match.names, (1 - seat) as Seat);
  const myTurn = (busy || !match.over) && turn === seat;
  const dan = counts.basket[seat];
  const quan = counts.basketQuan[seat];
  const debt = match.debt[seat];
  const win = winner(match);

  let line: string;
  if (match.over && !busy)
    line =
      win === 'hoa'
        ? `Hoà, ${score(match, seat)} điểm`
        : win === seat
          ? `Thắng · ${score(match, seat)} điểm`
          : `Thua · ${score(match, seat)} điểm`;
  else if (note) line = note;
  else if (myTurn && busy) line = 'Đang rải quân…';
  else if (myTurn && picking) line = 'Chọn hướng rải: mũi tên trái hoặc phải.';
  else if (myTurn) line = 'Chạm một ô có dân trên hàng của bạn.';
  else line = busy ? `${other} đang rải quân…` : `Chờ ${other} đi.`;

  return (
    <div
      className="absolute left-0 right-0 flex justify-center px-3"
      style={{
        [seat === 0 ? 'bottom' : 'top']: 6,
        transform: seat === 1 ? 'rotate(180deg)' : undefined,
      }}
    >
      <Plank
        className={`pointer-events-auto flex w-full items-center rounded-[14px] transition-[filter] duration-300 ${big ? 'h-[74px] max-w-[760px] gap-3.5 px-4' : 'h-[54px] max-w-[640px] gap-2.5 px-2.5'} ${
          myTurn ? '' : 'oq-quiet'
        }`}
      >
        <span
          aria-hidden
          className={`${DISPLAY} grid shrink-0 place-items-center rounded-full border-2 border-[color:var(--oq-rim)] text-white ${big ? 'h-11 w-11 text-[20px]' : 'h-8 w-8 text-[15px]'}`}
          style={{ background: SEAT[seat].color }}
        >
          {/* Chưa đặt tên thì dùng chữ của bên (Đ, X): "Bên Đỏ" và "Bên Xanh" cùng bắt đầu bằng B. */}
          {match.names[seat].trim() ? me[0]?.toUpperCase() : seat === 0 ? 'Đ' : 'X'}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2">
            <span
              className={`${DISPLAY} oq-carve truncate leading-tight ${big ? 'text-[21px]' : 'text-[15px]'}`}
            >
              {me}
            </span>
            {myTurn && (
              <span
                className={`shrink-0 rounded-full px-1.5 py-px font-bold text-white ${big ? 'text-[13px]' : 'text-[11px]'}`}
                style={{ background: SEAT[seat].color }}
              >
                Lượt bạn
              </span>
            )}
          </span>
          <span
            className={`oq-carve truncate font-bold leading-snug ${big ? 'text-[15px]' : 'text-[12px]'}`}
            role={myTurn ? 'status' : undefined}
          >
            {line}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end leading-none">
          <span
            className={`${DISPLAY} oq-carve tabular-nums ${big ? 'text-[28px]' : 'text-[20px]'}`}
          >
            {dan}
          </span>
          <span className={`oq-carve font-bold ${big ? 'text-[13px]' : 'text-[11px]'}`}>
            dân{quan ? ` · ${quan} quan` : ''}
            {debt ? ` · nợ ${debt}` : ''}
          </span>
        </span>
      </Plank>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="oq-plank oq-press oq-carve grid h-11 w-11 place-items-center rounded-full"
    >
      {children}
    </button>
  );
}

function MenuItem({
  icon,
  onClick,
  children,
}: {
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="oq-press oq-carve flex min-h-11 w-full items-center gap-2.5 rounded-[10px] px-2 text-left text-[15px] font-bold hover:bg-[rgb(255_244_220/.45)]"
    >
      {icon}
      {children}
    </button>
  );
}
