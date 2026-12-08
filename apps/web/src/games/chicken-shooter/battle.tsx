'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { loadMuted, setMuted, sfx, unlockAudio } from './audio';
import {
  LEGS_PER_MISSILE,
  H,
  MAX_LEVEL,
  isNoel,
  SHIPS,
  SHIP_MAX_X,
  SHIP_MAX_Y,
  SHIP_MIN_X,
  SHIP_MIN_Y,
  SPAWN_Y,
  TICK,
  W,
  WAVES,
  WEAPONS,
  step,
  type Game,
  type GameEvent,
  type Input,
} from './engine';
import { applyEvents, createFx, draw, layout, stepFx, toField, type View } from './render';
import { spritesFor, type Baked, type SpriteId } from './sprites';
import { DISPLAY } from './theme';

// Màn chơi: canvas toàn màn hình, thanh thông tin bằng DOM phía trên (mạng, điểm, tên lửa, chương,
// đùi gà), súng và nút tên lửa phía dưới. Điều khiển: chạm kéo ở đâu cũng được, phi thuyền đi theo độ
// dời của ngón tay (ngón tay không che phi thuyền); chuột thì phi thuyền bám theo con trỏ; bàn phím
// dùng mũi tên hoặc WASD, phím cách để phóng tên lửa. Phi thuyền tự bắn liên tục.
// Màn này không biết trận chạy ở đâu: một "driver" (một mình, chủ phòng, khách) đưa trận để vẽ.

export type Driver = {
  /** Tiến trận thêm `dt` giây với thao tác của máy này; trả về trận để vẽ và sự kiện mới. */
  tick: (dt: number, input: Input) => { game: Game; events: GameEvent[] };
  /** Vị trí phi thuyền của mình đoán trước (máy khách), nếu có. */
  own?: () => { x: number; y: number } | null;
};

/** Chạy trận ngay trên máy này (một mình, hoặc chủ phòng gắn thêm việc gửi ảnh chụp ở `after`). */
export function localDriver(
  game: Game,
  others: () => (Input | undefined)[] = () => [],
  after?: (events: GameEvent[]) => void,
): Driver {
  let acc = 0;
  return {
    tick: (dt, input) => {
      acc = Math.min(acc + dt, TICK * 6);
      const events: GameEvent[] = [];
      let first = true;
      while (acc >= TICK) {
        acc -= TICK;
        // Bấm tên lửa chỉ tính ở nhịp đầu, không thì một lần bấm phóng nhiều quả.
        const mine = first ? input : { ...input, missile: false };
        first = false;
        const ev = step(game, [mine, ...others()]);
        events.push(...ev);
        after?.(ev);
      }
      return { game, events };
    },
  };
}

type Hud = {
  lives: number;
  score: number;
  missiles: number;
  legs: number;
  weapon: string;
  level: number;
  chapter: number;
  wave: number;
  alive: boolean;
  mate: { name: string; lives: number; alive: boolean } | null;
};

export function Battle({
  driver,
  seat,
  online,
  exitLabel,
  notice,
  onEvents,
  onExit,
  onAgain,
}: {
  driver: Driver;
  seat: number;
  online: boolean;
  /** Chữ trên nút thoát (menu và màn kết thúc). */
  exitLabel?: string;
  notice?: string | null;
  /** Mọi sự kiện của trận (để lưu tiến độ khi qua chương, hết ván). */
  onEvents?: (ev: GameEvent[], game: Game) => void;
  onExit: () => void;
  onAgain?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [banner, setBanner] = useState<{ key: number; title: string; sub?: string } | null>(null);
  const [result, setResult] = useState<{ won: boolean; score: number; chapter: number } | null>(
    null,
  );
  const [paused, setPaused] = useState(false);
  const [muted, setMutedState] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const missile = useRef(false);
  const onEventsRef = useRef(onEvents);
  onEventsRef.current = onEvents;

  useEffect(() => setMutedState(loadMuted()), []);

  useEffect(() => {
    const host = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const view: View = { w: 1, h: 1, dpr: 1 };
    let sprites: Record<SpriteId, Baked> | null = null;
    const fx = createFx();
    const target = { x: W / 2, y: SPAWN_Y, set: false };
    const keys = new Set<string>();
    let drag: { fx: number; fy: number; sx: number; sy: number; id: number } | null = null;
    let last = performance.now();
    let raf = 0;
    let latest: Game | null = null;
    let hudKey = '';
    let bannerKey = 0;
    let ended = false;

    const resize = () => {
      view.w = host.clientWidth || 1;
      view.h = host.clientHeight || 1;
      view.dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(view.w * view.dpr);
      cv.height = Math.round(view.h * view.dpr);
      cv.style.width = `${view.w}px`;
      cv.style.height = `${view.h}px`;
      void spritesFor(layout(view).s * view.dpr).then((s) => (sprites = s));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const me = () => latest?.players.find((p) => p.seat === seat) ?? null;
    const field = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return toField(layout(view), e.clientX - r.left, e.clientY - r.top);
    };
    const onDown = (e: PointerEvent) => {
      unlockAudio();
      if (e.pointerType === 'mouse') return;
      const f = field(e);
      const p = driver.own?.() ?? me();
      drag = { fx: f.x, fy: f.y, sx: p?.x ?? target.x, sy: p?.y ?? target.y, id: e.pointerId };
    };
    const onMove = (e: PointerEvent) => {
      const f = field(e);
      if (e.pointerType === 'mouse') {
        target.x = f.x;
        target.y = f.y;
        target.set = true;
      } else if (drag && drag.id === e.pointerId) {
        // Kéo 1:1.2 cho đỡ phải lê ngón tay nhiều trên màn nhỏ.
        target.x = drag.sx + (f.x - drag.fx) * 1.2;
        target.y = drag.sy + (f.y - drag.fy) * 1.2;
        target.set = true;
      }
    };
    const onUp = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) drag = null;
    };
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.type === 'keydown') {
        unlockAudio();
        if (k === ' ' || k === 'x') {
          missile.current = true;
          e.preventDefault();
        }
        if (k === 'escape' || k === 'p') setPaused((p) => (online ? p : !p));
        keys.add(k);
      } else keys.delete(k);
      if (k.startsWith('arrow')) e.preventDefault();
    };
    cv.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    const sound = (events: GameEvent[]) => {
      let shots = false;
      for (const e of events) {
        if (e.k === 'kill') (e.kind === 'boss' ? sfx.boss : sfx.kill)();
        else if (e.k === 'hit') shots = true;
        else if (e.k === 'fire' && e.seat === seat) (e.weapon === 'set' ? sfx.zap : sfx.pew)();
        else if (e.k === 'egg') sfx.egg();
        else if (e.k === 'pickup' && e.seat === seat) (e.item === 'leg' ? sfx.leg : sfx.pickup)();
        else if (e.k === 'level' && e.seat === seat) sfx.level();
        else if (e.k === 'newMissile' && e.seat === seat) sfx.newMissile();
        else if (e.k === 'launch') sfx.launch();
        else if (e.k === 'blast') sfx.blast();
        else if (e.k === 'hurt' && e.seat === seat) sfx.hurt();
        else if (e.k === 'die') sfx.die();
        else if (e.k === 'wave') (e.boss ? sfx.alarm : sfx.wave)();
        else if (e.k === 'clear' || e.k === 'won') sfx.clear();
        else if (e.k === 'over') sfx.over();
      }
      if (shots) sfx.hit();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Bàn phím: dời điểm đích theo tốc độ phi thuyền.
      const kx =
        (keys.has('arrowright') || keys.has('d') ? 1 : 0) -
        (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
      const ky =
        (keys.has('arrowdown') || keys.has('s') ? 1 : 0) -
        (keys.has('arrowup') || keys.has('w') ? 1 : 0);
      const p = me();
      if ((kx || ky) && p) {
        const sp = SHIPS[p.ship].speed * 0.8 * dt;
        target.x = (target.set ? target.x : p.x) + kx * sp;
        target.y = (target.set ? target.y : p.y) + ky * sp;
        target.set = true;
      }
      if (!target.set && p) {
        target.x = p.x;
        target.y = p.y;
      }
      target.x = Math.min(SHIP_MAX_X, Math.max(SHIP_MIN_X, target.x));
      target.y = Math.min(SHIP_MAX_Y, Math.max(SHIP_MIN_Y, target.y));

      if (!pausedRef.current) {
        const { game, events } = driver.tick(dt, {
          tx: target.x,
          ty: target.y,
          missile: missile.current,
        });
        missile.current = false;
        latest = game;
        if (events.length) {
          applyEvents(fx, events, online ? seat : null);
          sound(events);
          onEventsRef.current?.(events, game);
          for (const e of events) {
            if (e.k === 'wave') {
              bannerKey++;
              setBanner(
                e.boss
                  ? {
                      key: bannerKey,
                      title: isNoel(e.chapter) ? 'Gà Vua Noel!' : 'Trùm tới!',
                      sub: `Chương ${e.chapter}`,
                    }
                  : {
                      key: bannerKey,
                      title: `Đợt ${e.wave}/${WAVES}`,
                      sub:
                        e.wave === 1
                          ? isNoel(e.chapter)
                            ? `Chương ${e.chapter} · Đêm Noel`
                            : `Chương ${e.chapter}`
                          : undefined,
                    },
              );
            } else if (e.k === 'clear') {
              bannerKey++;
              setBanner({
                key: bannerKey,
                title: `Qua chương ${e.chapter}!`,
                sub: 'Chuẩn bị chương sau',
              });
            }
          }
        }
        if (!ended && (game.phase === 'over' || game.phase === 'won')) {
          ended = true;
          setResult({
            won: game.phase === 'won',
            score: game.players.reduce((s, q) => s + q.score, 0),
            chapter: game.chapter,
          });
        }
        // Thanh thông tin chỉ dựng lại khi số liệu đổi.
        const m = game.players.find((q) => q.seat === seat);
        const mate = game.players.find((q) => q.seat !== seat);
        sfx.beam(!!m && m.alive && m.weapon === 'laze' && game.phase === 'play');
        if (m) {
          const h: Hud = {
            lives: m.lives,
            score: m.score,
            missiles: m.missiles,
            legs: m.legs,
            weapon: m.weapon,
            level: m.level,
            chapter: game.chapter,
            wave: game.wave,
            alive: m.alive,
            mate: mate ? { name: mate.name, lives: mate.lives, alive: mate.alive } : null,
          };
          const key = JSON.stringify(h);
          if (key !== hudKey) {
            hudKey = key;
            setHud(h);
          }
        }
      }
      if (pausedRef.current) sfx.beam(false);
      if (latest && sprites) {
        stepFx(fx, pausedRef.current ? 0 : dt, isNoel(latest.chapter));
        draw(ctx, view, latest, fx, now / 1000, {
          sprites,
          local: seat,
          ownPos: driver.own?.() ?? null,
        });
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      // Tiếng laze chạy liền tới khi được tắt, nên rời trận phải tắt, kẻo ù mãi ở màn chọn tàu.
      sfx.beam(false);
      ro.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, [driver, seat, online]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner((b) => (b?.key === banner.key ? null : b)), 1700);
    return () => clearTimeout(t);
  }, [banner]);

  const toggleMute = () => {
    unlockAudio();
    setMuted(!muted);
    setMutedState(!muted);
  };

  return (
    <div ref={wrap} className="fixed inset-0 touch-none select-none overflow-hidden">
      <canvas ref={canvas} className="absolute inset-0 block" />

      {hud && (
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-[520px] flex-col gap-2 px-2.5 pt-[max(10px,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between gap-2">
            <span
              className="cs-cap h-11 pl-1.5 pr-3.5 text-[20px]"
              aria-label={`${hud.lives} mạng`}
            >
              <SpriteIcon id="i-heart" vb="0 0 40 36" className="h-7 w-8" />
              {hud.lives}
            </span>
            <span
              className="cs-cap cs-gold h-11 flex-1 justify-center px-4 text-[24px] tabular-nums"
              aria-label={`${hud.score} điểm`}
            >
              {hud.score.toLocaleString('vi-VN')}
            </span>
            <button
              type="button"
              onClick={() => (online ? setPaused((p) => !p) : setPaused(true))}
              className="cs-cap cs-press pointer-events-auto grid h-11 w-11 place-items-center"
              aria-label={online ? 'Menu' : 'Tạm dừng'}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                {online ? (
                  <path
                    d="M5 7h14M5 12h14M5 17h14"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ) : (
                  <path d="M8 5v14M16 5v14" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="cs-plank whitespace-nowrap px-3 py-1 text-[15px]">
              Chương {hud.chapter} ·{' '}
              {hud.wave >= WAVES ? 'Trùm' : `Đợt ${Math.max(1, hud.wave)}/${WAVES}`}
            </span>
            <span
              className="cs-cap h-9 pl-1.5 pr-3 text-[16px] tabular-nums"
              aria-label={`${hud.legs} trên ${LEGS_PER_MISSILE} đùi gà`}
            >
              <SpriteIcon id="drumstick" vb="0 0 44 44" className="h-6 w-6" />
              {hud.legs}/{LEGS_PER_MISSILE}
            </span>
          </div>
          {/* Bạn chơi cùng nằm hàng riêng, để bảng chương không phải viết tắt. */}
          {hud.mate && (
            <span
              className={`cs-cap h-9 self-start px-3 text-[14px] ${hud.mate.alive ? '' : 'opacity-60'}`}
            >
              {hud.mate.name}
              <SpriteIcon id="i-heart" vb="0 0 40 36" className="h-4 w-5" />
              {hud.mate.lives}
            </span>
          )}
        </div>
      )}

      {hud && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex max-w-[520px] items-end justify-between px-2.5 pb-[max(12px,env(safe-area-inset-bottom))]">
          <span className="cs-cap h-12 gap-2 pl-2 pr-4">
            <SpriteIcon
              id={hud.weapon === 'laze' ? 'bolt-laze' : hud.weapon === 'set' ? 'bolt-set' : 'bolt'}
              vb="0 0 24 110"
              className="h-11 w-3"
            />
            <span className="flex flex-col items-start leading-none">
              <span className="text-[15px]">
                {WEAPONS[hud.weapon as keyof typeof WEAPONS].name}
              </span>
              <span
                className="mt-1 flex gap-[3px]"
                aria-label={`Cấp ${hud.level} trên ${MAX_LEVEL}`}
              >
                {Array.from({ length: MAX_LEVEL }, (_, i) => (
                  <i
                    key={i}
                    className={`h-2 w-2 rounded-[3px] ${i < hud.level ? 'bg-[#ffd23d] shadow-[inset_0_-2px_0_#c87a00]' : 'bg-[#0b1650]'}`}
                  />
                ))}
              </span>
            </span>
          </span>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              unlockAudio();
              missile.current = true;
            }}
            disabled={hud.missiles <= 0 || !hud.alive}
            aria-label={`Phóng tên lửa, còn ${hud.missiles}`}
            className="cs-red cs-press pointer-events-auto relative grid h-[76px] w-[76px] place-items-center rounded-full"
          >
            <SpriteIcon id="i-rocket" vb="0 0 40 40" className="h-11 w-11" />
            <span className="cs-cap cs-gold-dark absolute -right-1.5 -top-1.5 grid h-8 min-w-8 place-items-center px-1 text-[15px] leading-none tabular-nums">
              {hud.missiles}
            </span>
          </button>
        </div>
      )}

      {banner && (
        <div
          key={banner.key}
          className="pointer-events-none absolute inset-x-0 top-[34%] flex flex-col items-center gap-1"
        >
          <span
            className={`cs-pop cs-logo text-[44px] text-[#ffc21a] [text-shadow:0_5px_0_#6a3200]`}
          >
            {banner.title}
          </span>
          {banner.sub && (
            <span className="cs-plank cs-pop px-4 py-1 text-[17px]">{banner.sub}</span>
          )}
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="cs-cap absolute left-1/2 top-[22%] -translate-x-1/2 px-4 py-2 text-[15px]"
        >
          {notice}
        </p>
      )}

      {paused && !result && (
        <Overlay title={online ? 'Menu' : 'Tạm dừng'}>
          {!online && (
            <BigButton onClick={() => setPaused(false)} red>
              Chơi tiếp
            </BigButton>
          )}
          <BigButton onClick={toggleMute}>{muted ? 'Bật tiếng' : 'Tắt tiếng'}</BigButton>
          {online && <BigButton onClick={() => setPaused(false)}>Đóng menu</BigButton>}
          <BigButton onClick={onExit}>{exitLabel ?? 'Về hangar (giữ chương)'}</BigButton>
        </Overlay>
      )}

      {result && (
        <Overlay title={result.won ? 'Thắng cả chiến dịch!' : 'Hết mạng rồi!'}>
          <p className={`${DISPLAY} text-center text-[18px]`}>
            {online ? 'Cả đội' : 'Điểm'}:{' '}
            <span className="text-[#ffd23d]">{result.score.toLocaleString('vi-VN')}</span>
            {!result.won && (
              <span className="block text-[15px] font-bold opacity-80">
                Dừng ở chương {result.chapter}
              </span>
            )}
          </p>
          {onAgain && (
            <BigButton onClick={onAgain} red>
              Chơi lại
            </BigButton>
          )}
          <BigButton onClick={onExit}>{exitLabel ?? 'Về hangar'}</BigButton>
        </Overlay>
      )}
    </div>
  );
}

function Overlay({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-[rgb(8_8_40/.6)] px-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="cs-panel cs-pop flex w-full max-w-[340px] flex-col gap-3 p-5"
      >
        <h2 className="cs-logo text-center text-[36px] text-[#ffc21a] [text-shadow:0_4px_0_#6a3200]">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

export function BigButton({
  children,
  onClick,
  red,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  red?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`cs-press min-h-14 w-full rounded-[18px] text-[20px] ${red ? 'cs-red' : 'cs-cap justify-center'}`}
    >
      {children}
    </button>
  );
}

/** Một hình trong bộ SVG dùng làm biểu tượng (bộ <defs> gắn một lần ở thẻ gốc). */
export function SpriteIcon({
  id,
  vb,
  className = '',
}: {
  id: string;
  vb: string;
  className?: string;
}) {
  return (
    <svg viewBox={vb} className={className} aria-hidden>
      <use href={`#${id}`} />
    </svg>
  );
}
