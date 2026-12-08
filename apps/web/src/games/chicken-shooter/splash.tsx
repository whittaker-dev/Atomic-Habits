'use client';

import { useEffect, useRef, useState } from 'react';
import { spritesFor } from './sprites';

// Màn loading của Chicken Shooter: logo như banner, bên dưới một đường băng; phi thuyền vàng bay dọc
// theo tiến độ thật (font Grandstander và Lexend kể cả mảnh tiếng Việt, rồi vẽ sẵn bộ hình cho cỡ màn
// hình này), túi bắp rải trên đường bị "nhặt" dần. Hiện ít nhất một nhịp, lâu nhất vài giây.

const MIN_MS = 1200;
const MAX_MS = 8000;
const FADE_MS = 400;
const SAMPLE = 'Chương 1 · Đợt 3/10 · Tia vàng · Phóng tên lửa 0123456789';
const FACES = [
  '900 1em Grandstander',
  '800 1em Grandstander',
  '500 1em Lexend',
  '700 1em Lexend',
  '800 1em Lexend',
];

export function Splash({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let alive = true;
    let fonts = 0;
    let art = 0;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const real = fonts * 0.4 + art * 0.6;
      const guess = 0.9 * (1 - Math.exp(-((performance.now() - t0) / 1000) * 1.3));
      setProgress((p) => Math.max(p, real, guess));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let n = 0;
    const fontsReady = Promise.all(
      FACES.map((f) =>
        document.fonts
          .load(f, SAMPLE)
          .catch(() => undefined)
          .then(() => (fonts = ++n / FACES.length)),
      ),
    );
    // Cỡ vẽ sẵn đoán theo màn hình hiện tại; màn chơi dùng lại nếu khớp, không thì tự vẽ cỡ khác.
    const s =
      Math.min(window.innerWidth / 360, window.innerHeight / 640) *
      Math.min(window.devicePixelRatio || 1, 2);
    const artReady = spritesFor(s, (p) => (art = p)).catch(() => undefined);
    void Promise.race([Promise.all([fontsReady, artReady, wait(MIN_MS)]), wait(MAX_MS)]).then(
      () => {
        if (!alive) return;
        cancelAnimationFrame(raf);
        setProgress(1);
        setLeaving(true);
        setTimeout(() => alive && done.current(), reduce ? 0 : FADE_MS);
      },
    );
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  const pct = Math.round(progress * 100);
  return (
    <div
      role="progressbar"
      aria-label="Đang nạp đạn"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`cs-root fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 px-6 transition-opacity duration-[400ms] motion-reduce:transition-none ${leaving ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center">
        <span className="cs-logo text-[54px] text-[#ffc21a] [text-shadow:0_5px_0_#6a3200]">
          CHICKEN
        </span>
        <span className="cs-logo text-[50px] text-[#4fc8ff] [-webkit-text-stroke-color:#0b1650] [text-shadow:0_5px_0_#0b1650]">
          SHOOTER
        </span>
        <span className="cs-plank mt-2 px-6 py-1 text-[19px]">ONLINE</span>
      </div>
      <div className="relative h-16 w-full max-w-[320px]">
        <div className="absolute inset-x-0 top-7 h-3 rounded-full border-[3px] border-[#0b1650] bg-[rgb(11_22_80/.7)]">
          <div
            className="h-full rounded-full bg-[linear-gradient(#ffe27a,#ffb514)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        {[0.2, 0.4, 0.6, 0.8].map((x) =>
          progress < x ? (
            <svg
              key={x}
              viewBox="0 0 40 44"
              className="absolute top-0 h-6 w-6 -translate-x-1/2"
              style={{ left: `${x * 100}%` }}
              aria-hidden
            >
              <use href="#corn-sack" />
            </svg>
          ) : null,
        )}
        <svg
          viewBox="-6 -4 152 186"
          className="absolute -top-4 h-14 w-11 -translate-x-1/2 rotate-90"
          style={{ left: `${pct}%` }}
          aria-hidden
        >
          <use href="#hero-ship-y" width="140" height="150" />
        </svg>
      </div>
      <p className="cs-cap px-4 py-1.5 text-[15px] tabular-nums">Đang nạp đạn {pct}%</p>
    </div>
  );
}
