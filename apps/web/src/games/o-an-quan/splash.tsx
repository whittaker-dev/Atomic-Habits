'use client';

import { useEffect, useRef, useState } from 'react';
import { DISPLAY } from './theme';

// Màn loading lúc mới vào Ô Ăn Quan: tấm biển gỗ tên game trên chiếu cói, bên dưới một bàn gỗ nhỏ
// mười ô; mỗi phần mười việc nạp xong là một viên sỏi rơi vào một ô. Game không có ảnh hay âm thanh
// tải về (cảnh 3D vẽ bằng canvas, tiếng tổng hợp bằng WebAudio), nên thứ phải chờ là font: Paytone One
// cho biển gỗ và số đếm, Quicksand cho chữ thường, cả mảnh tiếng Việt. Hiện ít nhất một nhịp, lâu
// nhất vài giây (mạng chậm thì vào trước, chữ tự đổi font khi font về).

const MIN_MS = 1200;
const MAX_MS = 8000;
const FADE_MS = 450;
// Câu mẫu có dấu: Google Fonts tách mảnh tiếng Việt riêng, đo bằng chữ không dấu thì mảnh đó chưa tải.
const SAMPLE = 'Ô Ăn Quan · Lượt bạn · rải quân 0123456789';
const FACES = ['1em "Paytone One"', ...[500, 600, 700].map((w) => `${w} 1em Quicksand`)];

export function Splash({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let alive = true;
    let real = 0;
    const t0 = performance.now();
    // Tiến độ thật chỉ nhảy khi một font về; giữa hai lần, sỏi tự nhích dần (dừng ở 90%).
    let raf = 0;
    const tick = () => {
      const guess = 0.9 * (1 - Math.exp(-((performance.now() - t0) / 1000) * 1.2));
      setProgress((p) => Math.max(p, real, guess));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let n = 0;
    const fonts = Promise.all(
      FACES.map((f) =>
        document.fonts
          .load(f, SAMPLE)
          .catch(() => undefined)
          .then(() => (real = ++n / FACES.length)),
      ),
    );
    void Promise.race([Promise.all([fonts, wait(MIN_MS)]), wait(MAX_MS)]).then(() => {
      if (!alive) return;
      cancelAnimationFrame(raf);
      setProgress(1);
      setLeaving(true);
      setTimeout(() => alive && done.current(), reduce ? 0 : FADE_MS);
    });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  const pct = Math.round(progress * 100);
  const filled = Math.floor(progress * 10 + 1e-6);
  return (
    <div
      role="progressbar"
      aria-label="Đang bày bàn"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`oq-mat fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 px-6 transition-opacity duration-[450ms] motion-reduce:transition-none ${leaving ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="oq-sign-wrap">
        <div className="oq-plank oq-sign px-9 pb-3 pt-4">
          <h1
            className={`${DISPLAY} oq-engrave whitespace-nowrap text-center text-[44px] leading-none`}
          >
            Ô Ăn Quan
          </h1>
        </div>
      </div>
      <div aria-hidden className="oq-plank flex items-center gap-2 rounded-[28px] p-2.5">
        <span className="h-[86px] w-7 rounded-l-full rounded-r-[10px] bg-[color:var(--oq-woodDeep)] shadow-[inset_0_3px_6px_rgb(60_30_10/.55)]" />
        <span className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="grid h-10 w-9 place-items-center rounded-[9px] bg-[color:var(--oq-woodDeep)] shadow-[inset_0_3px_6px_rgb(60_30_10/.55)]"
            >
              {i < filled && (
                <span
                  className={`oq-drop h-3.5 w-4 rounded-full ${i % 3 === 0 ? 'bg-[color:var(--oq-pebbleDark)]' : 'bg-[color:var(--oq-pebble)]'} shadow-[0_2px_2px_rgb(0_0_0/.35)]`}
                />
              )}
            </span>
          ))}
        </span>
        <span className="h-[86px] w-7 rounded-l-[10px] rounded-r-full bg-[color:var(--oq-woodDeep)] shadow-[inset_0_3px_6px_rgb(60_30_10/.55)]" />
      </div>
      <p className="oq-carve rounded-full bg-[rgb(255_244_220/.7)] px-4 py-1 text-[14px] font-bold tabular-nums">
        Đang bày bàn {pct}%
      </p>
    </div>
  );
}
