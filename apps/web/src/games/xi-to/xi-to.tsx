'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { loadName, saveName } from '../bong-bong-bum/name';
import { isValidCode, normalizeCode, type NetError } from '../bong-bong-bum/net';
import { ERROR_TEXT } from './net';
import { loadRoomSave, OnlineRoom, type OnlineMode } from './online';
import { HomeScreen } from './screens';
import { SoloTable } from './solo';

// Khung của Xì Tố: màn vào bàn (tên, mở bàn, nhập mã, luật), bàn online (online.tsx) và bàn chơi với
// máy (solo.tsx). Mở bằng link
// mời (?room=MÃ) thì vào thẳng bàn nếu đã có tên. F5 giữa trận thì vào lại đúng bàn đó.

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700;800&family=Playfair+Display:wght@700;800;900&display=swap';

// Màu của quán: đêm nâu đen, kem giấy cũ, hổ phách của ngọn đèn, đỏ máu. Hoạt ảnh của lớp giao diện
// trên bàn (đồng hồ lượt, bong bóng lời nói, chữ TẠCH/ĐOÀNG, màn trắng rồi tối khi trúng đạn).
const CSS = `
.xt-root{--xt-night:#0b0807;--xt-panel:#16100d;--xt-line:#33261e;--xt-cream:#f1e6d2;--xt-muted:#a8957e;--xt-amber:#e8a33d;--xt-blood:#8e1426;--xt-blood-bright:#e0303f;caret-color:var(--xt-amber)}
.xt-root ::selection{background:var(--xt-amber);color:var(--xt-night)}
.xt-root :is(h1,h2,h3){color:inherit;letter-spacing:normal}
.xt-display{font-family:'Playfair Display',Georgia,serif;font-weight:900;letter-spacing:-0.01em}
@keyframes xt-timer{from{transform:scaleX(var(--from,1))}to{transform:scaleX(0)}}
.xt-timer{animation-name:xt-timer;animation-timing-function:linear;animation-fill-mode:forwards}
@keyframes xt-pop{from{transform:translateY(6px) scale(.96);opacity:0}to{transform:none;opacity:1}}
.xt-pop{animation:xt-pop .35s cubic-bezier(.16,1,.3,1) both}
@keyframes xt-slam{0%{transform:scale(2.4);opacity:0}18%{transform:scale(.92);opacity:1}30%{transform:scale(1.04)}100%{transform:scale(1)}}
.xt-slam{animation:xt-slam .7s cubic-bezier(.16,1,.3,1) both}
@keyframes xt-pulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.6)}}
.xt-pulse{animation:xt-pulse .8s ease-in-out infinite}
@keyframes xt-whiteout{0%{opacity:1}100%{opacity:0}}
.xt-whiteout{animation:xt-whiteout .5s ease-out both}
@keyframes xt-blackout{0%,30%{opacity:0}100%{opacity:.92}}
.xt-blackout{animation:xt-blackout 2.2s ease-in both}
@media (prefers-reduced-motion:reduce){.xt-pop,.xt-slam,.xt-pulse{animation:none}}
`;

type View = { kind: 'home' } | { kind: 'online'; mode: OnlineMode } | { kind: 'solo' };

export function XiTo() {
  const [name, setName] = useState('');
  const [view, setView] = useState<View>({ kind: 'home' });
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingRoom, setPendingRoom] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadName();
    setName(saved);
    const params = new URLSearchParams(window.location.search);
    const code = normalizeCode(params.get('room') ?? '');
    if (params.has('room')) window.history.replaceState(null, '', window.location.pathname);

    const room = loadRoomSave();
    if (room && (!params.has('room') || code === room.code)) {
      const hostName = room.host?.names[0];
      if (hostName) {
        setName(hostName);
        return setView({ kind: 'online', mode: { kind: 'host', resume: room } });
      }
      if (saved)
        return setView({ kind: 'online', mode: { kind: 'join', code: room.code, resume: room } });
    }
    if (!params.has('room')) return;
    if (!isValidCode(code))
      return setNotice('Link mời không hợp lệ — kiểm tra lại mã bàn 6 ký tự.');
    if (saved) setView({ kind: 'online', mode: { kind: 'join', code } });
    else setPendingRoom(code);
  }, []);

  const rename = (n: string) => {
    saveName(n);
    setName(n.trim());
  };
  const home = (error?: NetError) => {
    setView({ kind: 'home' });
    setNotice(error ? ERROR_TEXT[error] : null);
  };

  return (
    <div className="xt-root relative min-h-dvh bg-[color:var(--xt-night)] bg-[radial-gradient(90%_55%_at_50%_-10%,#3b2414_0%,transparent_65%)] font-['Be_Vietnam_Pro',system-ui,sans-serif] text-[17px] text-[color:var(--xt-cream)]">
      <link rel="stylesheet" href={FONT_URL} precedence="default" />
      <style href="xt-styles" precedence="default">
        {CSS}
      </style>
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-3 pb-12 sm:px-6">
        <nav className="flex min-h-11 items-center">
          {view.kind === 'home' ? (
            <Link
              href="/games"
              className="-ml-2 flex min-h-11 items-center px-2 text-sm font-bold text-[color:var(--xt-muted)] hover:text-[color:var(--xt-cream)]"
            >
              ← Games
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => home()}
              className="-ml-2 flex min-h-11 items-center px-2 text-sm font-bold text-[color:var(--xt-muted)] hover:text-[color:var(--xt-cream)]"
            >
              ← Rời bàn
            </button>
          )}
        </nav>
        <main>
          {view.kind === 'home' && (
            <HomeScreen
              name={name}
              onName={rename}
              notice={notice}
              pendingRoom={pendingRoom}
              onHost={() => {
                setNotice(null);
                setView({ kind: 'online', mode: { kind: 'host' } });
              }}
              onJoin={(code) => {
                setNotice(null);
                setPendingRoom(null);
                setView({ kind: 'online', mode: { kind: 'join', code } });
              }}
              onSolo={() => {
                setNotice(null);
                setView({ kind: 'solo' });
              }}
            />
          )}
          {view.kind === 'solo' && <SoloTable name={loadName() || name} onExit={() => home()} />}
          {view.kind === 'online' && (
            <OnlineRoom
              key={view.mode.kind === 'join' ? `join-${view.mode.code}` : 'host'}
              mode={view.mode}
              name={loadName() || name}
              onExit={home}
            />
          )}
        </main>
      </div>
    </div>
  );
}
