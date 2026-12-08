'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { nameError } from '../bong-bong-bum/name';
import { CODE_LENGTH, normalizeCode } from '../bong-bong-bum/net';
import { BigButton } from './battle';
import { CHAPTERS, SHIPS, SHIP_IDS, isNoel, type ShipId } from './engine';
import type { Lobby } from './net';
import type { Save } from './store';
import { DISPLAY } from './theme';

// Hangar (màn vào game) và phòng chờ chơi với bạn, theo đúng bố cục đã duyệt: logo, chọn chế độ,
// phi thuyền trên bệ phóng với ba chỉ số, hàng thẻ bốn phi thuyền, nút đỏ "BAY THÔI!".

const SYMBOL: Record<ShipId, string> = {
  vang: 'hero-ship-y',
  xanh: 'hero-ship-b',
  do: 'hero-ship-r',
  tim: 'hero-ship-p',
};

/** Ba chỉ số hiện trên 5 ô, quy từ thông số thật của phi thuyền. */
function stats(id: ShipId) {
  const s = SHIPS[id];
  return [
    ['Tốc độ', Math.round(((s.speed - 400) / 300) * 4) + 1],
    ['Sức bắn', Math.round((s.power - 1) * 10) + 2],
    ['Giáp', s.armor * 2],
  ] as const;
}

export function ShipArt({ id, className = '' }: { id: ShipId; className?: string }) {
  return (
    <svg viewBox="-6 -4 152 186" className={className} aria-hidden>
      <use href={`#${SYMBOL[id]}`} width="140" height="150" />
    </svg>
  );
}

/** Mũi tên vẽ tay thay cho ký tự ‹ ›: ký tự lệch tâm và đổi dáng theo font. */
export function Chevron({
  dir,
  className = 'h-4 w-4',
}: {
  dir: 'left' | 'right';
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <path
        d={dir === 'left' ? 'M10.5 2.5 5 8l5.5 5.5' : 'M5.5 2.5 11 8l-5.5 5.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Sao cố định theo chỉ số (băm), để lần vẽ nào cũng giống nhau. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// Làm tròn một chữ số: số thực dài in ra thuộc tính SVG có thể lệch chữ số cuối giữa máy chủ và
// trình duyệt, làm React báo lệch khi hydrate.
const r1 = (v: number) => Math.round(v * 10) / 10;
// Sao rải rộng hơn khung 400×800 vì hình được vẽ tràn ra hai bên trên màn hình ngang.
const STARS = Array.from({ length: 160 }, (_, i) => ({
  x: r1(hash(i) * 1600 - 600),
  y: r1(hash(i + 500) * 1000 - 200),
  r: r1(0.6 + hash(i + 900) * 1.4),
}));
const SPARKLES = [
  [62, 250, 9],
  [338, 120, 7],
  [300, 420, 10],
  [40, 520, 6],
  [210, 40, 6],
] as const;

/**
 * Nền vũ trụ cho các màn ngoài trận (hangar, phòng chờ, cẩm nang), cùng thế giới với sân chơi và
 * banner: tinh vân mờ, hành tinh xanh, hành tinh tím có vành, sao lấp lánh bốn cánh, vòm mặt trăng.
 */
export function SpaceBackdrop() {
  return (
    // Vẽ đúng cỡ (meet) rồi cho tràn ra ngoài khung: màn hình ngang không phóng to mặt trăng lên
    // che nửa màn hình, mà chỉ lộ thêm sao hai bên.
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <svg
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMax meet"
        overflow="visible"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <filter id="cs-bd-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="40" />
          </filter>
          <radialGradient id="cs-bd-blue" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#7fd8ff" />
            <stop offset=".55" stopColor="#2b7be0" />
            <stop offset="1" stopColor="#0d2a7a" />
          </radialGradient>
          <radialGradient id="cs-bd-lilac" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#d6b8ff" />
            <stop offset=".55" stopColor="#7a4ad8" />
            <stop offset="1" stopColor="#3a1f8a" />
          </radialGradient>
          <linearGradient id="cs-bd-moon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9a8e8" />
            <stop offset=".25" stopColor="#6a58b8" />
          </linearGradient>
        </defs>
        <g filter="url(#cs-bd-blur)" opacity=".55">
          <ellipse cx="320" cy="210" rx="120" ry="90" fill="#c03ad8" />
          <ellipse cx="70" cy="520" rx="130" ry="100" fill="#2a7ae0" />
        </g>
        {STARS.map((st, i) => (
          <circle
            key={i}
            cx={st.x}
            cy={st.y}
            r={st.r}
            fill="#fff"
            opacity={0.35 + (i % 4) * 0.15}
          />
        ))}
        {SPARKLES.map(([x, y, r], i) => (
          <path
            key={i}
            d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`}
            fill="#fff6c8"
          />
        ))}
        <circle cx="-10" cy="150" r="88" fill="url(#cs-bd-blue)" stroke="#0b1650" strokeWidth="4" />
        <ellipse
          cx="22"
          cy="118"
          rx="30"
          ry="12"
          fill="#bfeaff"
          opacity=".45"
          transform="rotate(-17 22 118)"
        />
        <circle
          cx="372"
          cy="470"
          r="34"
          fill="url(#cs-bd-lilac)"
          stroke="#0b1650"
          strokeWidth="3"
        />
        <ellipse
          cx="372"
          cy="470"
          rx="58"
          ry="10"
          fill="none"
          stroke="#e0c8ff"
          strokeOpacity=".75"
          strokeWidth="4"
          transform="rotate(-18 372 470)"
        />
        <circle
          cx="200"
          cy="1140"
          r="420"
          fill="url(#cs-bd-moon)"
          stroke="#0b1650"
          strokeWidth="4"
        />
        <g fill="rgb(40 24 110 / .35)">
          <ellipse cx="80" cy="760" rx="22" ry="9" />
          <ellipse cx="190" cy="742" rx="13" ry="5" />
          <ellipse cx="300" cy="756" rx="18" ry="7" />
        </g>
      </svg>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex flex-col items-center">
      <span className="cs-logo text-[52px] text-[#ffc21a] [text-shadow:0_5px_0_#6a3200]">
        CHICKEN
      </span>
      <span className="cs-logo text-[48px] text-[#4fc8ff] [-webkit-text-stroke-color:#0b1650] [text-shadow:0_5px_0_#0b1650]">
        SHOOTER
      </span>
      <span className="cs-plank mt-2 px-6 py-1 text-[19px]">ONLINE</span>
    </div>
  );
}

export function Hangar({
  save,
  setShip,
  name,
  setName,
  notice,
  initialCode,
  onSolo,
  onResume,
  onHost,
  onJoin,
  onGuide,
}: {
  save: Save;
  setShip: (s: ShipId) => void;
  name: string;
  setName: (n: string) => void;
  notice: string | null;
  initialCode: string;
  onSolo: (chapter: number) => void;
  onResume: () => void;
  onHost: () => void;
  onJoin: (code: string) => void;
  onGuide: () => void;
}) {
  const [mode, setMode] = useState<'solo' | 'duo'>(initialCode ? 'duo' : 'solo');
  const [chapter, setChapter] = useState(save.unlocked);
  const [code, setCode] = useState(initialCode);
  useEffect(() => setChapter(save.unlocked), [save.unlocked]);
  const ship = save.ship;
  const locked = (id: ShipId) => SHIPS[id].unlock >= save.unlocked;
  const idx = SHIP_IDS.indexOf(ship);
  const cycle = (d: number) => {
    for (let k = 1; k <= SHIP_IDS.length; k++) {
      const next = SHIP_IDS[(idx + d * k + SHIP_IDS.length * 4) % SHIP_IDS.length]!;
      if (!locked(next)) return setShip(next);
    }
  };
  const nameErr = nameError(name);

  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[460px] flex-col gap-3 px-4 pb-6 pt-[max(12px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between">
        <Link href="/games" className="cs-cap cs-press h-10 gap-1 pl-2 pr-3 text-[14px]">
          <Chevron dir="left" />
          Games
        </Link>
        <span className="cs-cap h-10 px-3 text-[14px]" aria-label={`Điểm cao nhất ${save.best}`}>
          Kỷ lục <span className="text-[#ffd23d]">{save.best.toLocaleString('vi-VN')}</span>
        </span>
        <button type="button" onClick={onGuide} className="cs-cap cs-press h-10 px-3 text-[14px]">
          Cẩm nang
        </button>
      </div>

      <Logo />

      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Chế độ chơi">
        {(['solo', 'duo'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`cs-press h-11 rounded-full text-[16px] ${DISPLAY} ${
              mode === m
                ? 'cs-cap cs-gold-dark justify-center'
                : 'border-2 border-[#3d86ff] bg-[rgb(11_22_80/.6)]'
            }`}
          >
            {m === 'solo' ? 'Một mình' : 'Chơi với bạn'}
          </button>
        ))}
      </div>

      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={() => cycle(-1)}
          aria-label="Phi thuyền trước"
          className="cs-cap cs-press absolute left-0 grid h-12 w-12 place-items-center text-[26px]"
        >
          <Chevron dir="left" className="h-6 w-6" />
        </button>
        <div className="flex flex-col items-center">
          <ShipArt id={ship} className="cs-bob h-[clamp(120px,20vh,200px)] w-auto" />
          <svg viewBox="0 0 240 40" className="-mt-6 h-9 w-[230px]" aria-hidden>
            <ellipse cx="120" cy="24" rx="116" ry="14" fill="#0b1650" />
            <ellipse
              cx="120"
              cy="20"
              rx="112"
              ry="13"
              fill="#5a8ad8"
              stroke="#0b1650"
              strokeWidth="3"
            />
            <ellipse
              cx="120"
              cy="20"
              rx="76"
              ry="7"
              fill="none"
              stroke="#fff"
              strokeOpacity=".6"
              strokeWidth="3"
              strokeDasharray="6 8"
            />
          </svg>
        </div>
        <button
          type="button"
          onClick={() => cycle(1)}
          aria-label="Phi thuyền sau"
          className="cs-cap cs-press absolute right-0 grid h-12 w-12 place-items-center text-[26px]"
        >
          <Chevron dir="right" className="h-6 w-6" />
        </button>
      </div>

      <h2 className="cs-logo text-center text-[28px] text-[#ffd23d] [-webkit-text-stroke-width:2px] [text-shadow:0_3px_0_#4a2000]">
        {SHIPS[ship].name}
      </h2>
      <div className="mx-auto grid w-full max-w-[320px] gap-1.5">
        {stats(ship).map(([label, n]) => (
          <div key={label} className="grid grid-cols-[76px_1fr] items-center text-[14px] font-bold">
            {label}
            <span className="flex gap-[3px]" aria-label={`${label} ${n} trên 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <i
                  key={i}
                  className={`h-3 flex-1 rounded-[4px] border-[1.5px] ${
                    i < n
                      ? 'border-[#6a3200] bg-[linear-gradient(#ffe27a,#ffb514)]'
                      : 'border-[#3d86ff] bg-[rgb(11_22_80/.7)]'
                  }`}
                />
              ))}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Chọn phi thuyền">
        {SHIP_IDS.map((id) => {
          const off = locked(id);
          const on = id === ship;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={
                off ? `${SHIPS[id].name}, mở khi qua chương ${SHIPS[id].unlock}` : SHIPS[id].name
              }
              disabled={off}
              onClick={() => setShip(id)}
              className={`cs-press relative grid h-[84px] place-items-center rounded-[18px] border-[3px] disabled:opacity-100 ${
                on
                  ? 'border-[#6a3200] bg-[linear-gradient(#ffe27a,#ffb514)] shadow-[inset_0_3px_0_rgb(255_255_255/.5),0_4px_0_#6a3200]'
                  : 'border-[#0b1650] bg-[linear-gradient(#3d86ff,#1d4fc9)] shadow-[inset_0_3px_0_rgb(255_255_255/.3),0_4px_0_#0b1650]'
              }`}
            >
              <ShipArt id={id} className={`h-[70px] w-[58px] ${off ? 'opacity-40' : ''}`} />
              {off && (
                <span
                  className={`absolute inset-0 grid place-items-center rounded-[15px] bg-[rgb(11_22_80/.55)] text-center text-[12px] leading-tight text-white [text-shadow:0_2px_0_#0b1650] ${DISPLAY}`}
                >
                  Qua chương
                  <br />
                  {SHIPS[id].unlock} để mở
                </span>
              )}
            </button>
          );
        })}
      </div>

      {notice && (
        <p role="alert" className="cs-cap justify-center px-4 py-2 text-center text-[14px]">
          {notice}
        </p>
      )}

      {mode === 'solo' ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold">Bắt đầu từ</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Chương trước"
                disabled={chapter <= 1}
                onClick={() => setChapter((c) => Math.max(1, c - 1))}
                className="cs-cap cs-press grid h-10 w-10 place-items-center p-0"
              >
                <Chevron dir="left" />
              </button>
              <span
                aria-live="polite"
                className="cs-plank relative min-w-[132px] justify-center px-3 py-1.5 text-[17px] tabular-nums"
              >
                Chương {chapter}
                {isNoel(chapter) && (
                  <svg
                    viewBox="0 0 70 70"
                    className="pointer-events-none absolute -right-3 -top-4 h-8 w-8 rotate-[18deg]"
                    aria-hidden
                  >
                    <use href="#hat" width="70" height="70" />
                  </svg>
                )}
                <span className="sr-only">
                  {isNoel(chapter) ? ', đêm Noel' : ''}, đã mở tới chương {save.unlocked} trên{' '}
                  {CHAPTERS}
                </span>
              </span>
              <button
                type="button"
                aria-label="Chương sau"
                disabled={chapter >= save.unlocked}
                onClick={() => setChapter((c) => Math.min(save.unlocked, c + 1))}
                className="cs-cap cs-press grid h-10 w-10 place-items-center p-0"
              >
                <Chevron dir="right" />
              </button>
            </div>
          </div>
          {save.run && (
            <BigButton onClick={onResume}>Chơi tiếp chương {save.run.chapter}</BigButton>
          )}
          <button
            type="button"
            onClick={() => onSolo(chapter)}
            className="cs-red cs-press h-16 rounded-[22px] text-[30px]"
          >
            BAY THÔI!
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-bold">Tên của bạn</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={16}
              autoComplete="nickname"
              className="h-12 rounded-[14px] border-[3px] border-[#0b1650] bg-white px-3 text-[17px] font-bold text-[#0b1650] outline-none focus:border-[#ffb514]"
            />
            {name && nameErr && (
              <span className="text-[13px] font-bold text-[#ffb0a8]">{nameErr}</span>
            )}
          </label>
          <button
            type="button"
            disabled={!!nameErr}
            onClick={onHost}
            className="cs-red cs-press h-14 rounded-[20px] text-[24px]"
          >
            Tạo phòng
          </button>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(normalizeCode(e.target.value))}
              placeholder={`Mã ${CODE_LENGTH} ký tự`}
              aria-label="Mã phòng"
              autoCapitalize="characters"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-[14px] border-[3px] border-[#0b1650] bg-white px-3 font-mono text-[18px] font-bold uppercase tracking-[0.2em] text-[#0b1650] outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#4a5078] focus:border-[#ffb514]"
            />
            <button
              type="button"
              disabled={code.length !== CODE_LENGTH || !!nameErr}
              onClick={() => onJoin(code)}
              className="cs-cap cs-press h-12 px-5 text-[18px]"
            >
              Vào
            </button>
          </div>
          <p className="text-[13px] font-semibold opacity-85">
            Hai người hai máy cùng bắn một chiến dịch. Người tạo phòng gửi mã hoặc QR cho bạn.
          </p>
        </div>
      )}
    </div>
  );
}

export function LobbyScreen({
  lobby,
  seat,
  code,
  link,
  isHost,
  setShip,
  onStart,
  onLeave,
}: {
  lobby: Lobby | null;
  seat: number;
  code: string;
  link: string;
  isHost: boolean;
  setShip: (s: ShipId) => void;
  onStart: () => void;
  onLeave: () => void;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!link) return;
    let alive = true;
    void import('qrcode').then((QR) =>
      QR.toDataURL(link, {
        margin: 1,
        width: 360,
        color: { dark: '#0b1650', light: '#ffffff' },
      }).then((u) => alive && setQr(u)),
    );
    return () => {
      alive = false;
    };
  }, [link]);
  const seats = lobby?.seats ?? [];
  const mine = seats[seat];
  const ready = seats.length === 2 && seats.every((s) => s.connected);

  return (
    <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[460px] flex-col gap-4 px-4 pb-6 pt-[max(14px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onLeave}
          className="cs-cap cs-press h-10 gap-1 pl-2 pr-3 text-[14px]"
        >
          <Chevron dir="left" />
          Rời phòng
        </button>
        <span className="cs-plank px-3 py-1 text-[15px]">Phòng chờ</span>
      </div>
      {isHost && (
        <div className="cs-panel flex flex-col items-center gap-2 p-4 text-center">
          <span className="text-[14px] font-bold">Gửi mã này hoặc cho bạn quét QR</span>
          <span className={`${DISPLAY} font-mono text-[40px] tracking-[0.25em] text-[#ffd23d]`}>
            {code || '······'}
          </span>
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element -- ảnh QR tạo tại chỗ (data URL)
            <img
              src={qr}
              alt={`Mã QR vào phòng ${code}`}
              className="h-40 w-40 rounded-[14px] bg-white p-1.5"
            />
          ) : (
            <span className="h-40 w-40 rounded-[14px] bg-white/80" aria-hidden />
          )}
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(link).then(() => setCopied(true))}
            className="cs-cap cs-press h-10 px-4 text-[15px]"
          >
            {copied ? 'Đã chép link' : 'Chép link mời'}
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((i) => {
          const s = seats[i];
          return (
            <div
              key={i}
              className={`cs-panel flex flex-col items-center gap-1 p-3 ${s && !s.connected ? 'opacity-60' : ''}`}
            >
              {s ? (
                <ShipArt id={s.ship} className="h-[100px] w-[82px]" />
              ) : (
                <span className="grid h-[100px] place-items-center text-[30px] opacity-50">?</span>
              )}
              <span className={`${DISPLAY} text-[17px]`}>{s ? s.name : 'Chờ bạn vào…'}</span>
              <span className="text-[12px] font-bold opacity-80">
                {i === 0 ? 'Chủ phòng' : s && !s.connected ? 'Đã rời phòng' : 'Khách'}
              </span>
            </div>
          );
        })}
      </div>
      {mine && (
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Chọn phi thuyền">
          {SHIP_IDS.filter((id) => SHIPS[id].unlock === 0).map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mine.ship === id}
              aria-label={SHIPS[id].name}
              onClick={() => setShip(id)}
              className={`cs-press grid h-[72px] place-items-center rounded-[16px] border-[3px] ${
                mine.ship === id
                  ? 'border-[#6a3200] bg-[linear-gradient(#ffe27a,#ffb514)]'
                  : 'border-[#0b1650] bg-[linear-gradient(#3d86ff,#1d4fc9)]'
              }`}
            >
              <ShipArt id={id} className="h-[60px] w-[50px]" />
            </button>
          ))}
        </div>
      )}
      {isHost ? (
        <button
          type="button"
          disabled={!ready}
          onClick={onStart}
          className="cs-red cs-press h-16 rounded-[22px] text-[28px]"
        >
          {ready ? 'BAY THÔI!' : 'Chờ bạn vào…'}
        </button>
      ) : (
        <p role="status" className={`cs-cap justify-center py-3 text-[17px]`}>
          Chờ chủ phòng bấm bắt đầu…
        </p>
      )}
    </div>
  );
}
