'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Saira_Extra_Condensed } from 'next/font/google';
import Link from 'next/link';
import { FINISHES, MODELS, type Finish, type Model } from '@/lib/figures/models';
import { cn } from '@/lib/utils';
import { createFigureView, type FigureView, type LoadStatus } from './figure-view';

const display = Saira_Extra_Condensed({
  subsets: ['latin', 'vietnamese'],
  weight: '800',
  display: 'swap',
});

const SWATCHES = [
  '#c8ced2',
  '#b8843f',
  '#a83c30',
  '#7a5aa6',
  '#3a63a8',
  '#2f7f6d',
  '#e3d7ba',
  '#2b2d33',
];

const FOCUS =
  'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

type Paint = { color: string; finish: Finish };

const original = (model: Model): Paint => ({ color: model.color, finish: 'metal' });

export function FigureStudio() {
  const [index, setIndex] = useState(0);
  /** Màu và chất liệu người xem đã đổi, nhớ riêng từng món. */
  const [paints, setPaints] = useState<Record<string, Paint>>({});
  const [status, setStatus] = useState<LoadStatus>('loading');

  const model = MODELS[index]!;
  const paint = paints[model.id];
  const { color, finish } = paint ?? original(model);
  const tinted = model.accent !== undefined;

  const stage = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLUListElement>(null);
  const view = useRef<FigureView | null>(null);

  useEffect(() => {
    view.current = createFigureView(stage.current!, setStatus);
    return () => {
      view.current?.dispose();
      view.current = null;
    };
  }, []);

  useEffect(() => {
    view.current?.update({ model, color, finish });
  }, [model, color, finish]);

  // Trên điện thoại dãy ảnh cuộn ngang: đưa món đang xem vào giữa.
  useEffect(() => {
    const row = shelf.current!;
    const item = row.children[index] as HTMLElement;
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2 });
  }, [index]);

  const step = (by: number) => setIndex((i) => (i + by + MODELS.length) % MODELS.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ô chọn màu cũng dùng phím mũi tên.
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const change = (next: Partial<Paint>) =>
    setPaints({ ...paints, [model.id]: { color, finish, ...next } });
  const undo = () => {
    const { [model.id]: _, ...rest } = paints;
    setPaints(rest);
  };

  // Cả trang nhuốm theo màu của món đang xem; pha trắng để màu tối vẫn đọc được trên nền đen.
  const accent = tinted && color === model.color ? model.accent! : color;
  const theme = {
    '--accent': `color-mix(in oklab, ${accent} 68%, white)`,
    '--backdrop': `color-mix(in oklab, ${accent} 46%, var(--color-canvas))`,
  } as CSSProperties;

  return (
    <main
      style={theme}
      className="flex h-dvh flex-col overflow-hidden bg-canvas text-ink selection:bg-[var(--backdrop)]"
    >
      <header className="z-10 flex h-14 shrink-0 items-center justify-between px-md lg:h-16 lg:px-xl">
        <Link href="/" className={cn(FOCUS, 'text-body-sm text-ink-muted hover:text-ink')}>
          ← Trang chủ
        </Link>
        <p className="hidden text-body-sm text-ink-subtle lg:block">
          Kéo để xoay, cuộn để phóng, ← → để đổi món
        </p>
        <div className="flex items-center gap-xs">
          <IconButton label="Thu nhỏ" onClick={() => view.current?.zoom(-1)}>
            −
          </IconButton>
          <IconButton label="Phóng to" onClick={() => view.current?.zoom(1)}>
            +
          </IconButton>
          <button
            type="button"
            onClick={() => view.current?.recenter()}
            className={cn(FOCUS, 'h-10 pl-xs text-body-sm text-ink-muted hover:text-ink')}
          >
            Góc đầu
          </button>
        </div>
      </header>

      <section className="relative min-h-0 flex-1">
        <h1
          key={model.id}
          className={cn(
            display.className,
            'pointer-events-none absolute inset-x-0 top-0 whitespace-nowrap text-center uppercase text-[var(--backdrop)] transition-colors duration-300',
          )}
          // Chữ co theo độ dài tên để tên nào cũng chạy gần hết bề ngang.
          style={{
            fontSize: `min(${Math.round(245 / model.name.length)}vw, 40svh)`,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.01em',
          }}
        >
          {model.name}
        </h1>

        <div
          ref={stage}
          role="img"
          aria-label={`Mô hình 3D ${model.name}`}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />

        {status !== 'ready' && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-lg text-center text-body-sm text-ink-muted"
          >
            {status === 'loading' ? 'Đang tải mô hình…' : 'Không tải được mô hình, thử chọn lại.'}
          </p>
        )}

        <div className="pointer-events-none absolute bottom-md left-md hidden items-end gap-md lg:bottom-lg lg:left-xl lg:flex">
          <p className={cn(display.className, 'text-[56px] leading-[0.8] text-[var(--accent)]')}>
            {String(index + 1).padStart(2, '0')}
            <span className="text-[28px] text-ink-subtle">
              {' '}
              / {String(MODELS.length).padStart(2, '0')}
            </span>
          </p>
          <div className="pointer-events-auto flex gap-xs">
            <IconButton label="Món trước" onClick={() => step(-1)}>
              ←
            </IconButton>
            <IconButton label="Món sau" onClick={() => step(1)}>
              →
            </IconButton>
          </div>
        </div>
      </section>

      <section
        aria-label="Màu và chất liệu"
        className="z-10 flex shrink-0 flex-col gap-sm px-md pb-sm lg:absolute lg:bottom-[196px] lg:right-xl lg:w-[208px] lg:gap-md lg:p-0"
      >
        {!tinted && (
          <div role="group" aria-label="Chất liệu" className="flex gap-md lg:flex-col lg:gap-0">
            {FINISHES.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={finish === f.id}
                onClick={() => change({ finish: f.id })}
                className={cn(
                  FOCUS,
                  display.className,
                  'min-h-10 text-left text-[22px] uppercase leading-none transition-colors lg:text-[30px]',
                  finish === f.id ? 'text-[var(--accent)]' : 'text-ink-subtle hover:text-ink',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-xs lg:grid lg:grid-cols-5 lg:gap-sm">
          {SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Tô màu ${hex}`}
              aria-pressed={color === hex}
              onClick={() => change({ color: hex })}
              className={cn(
                FOCUS,
                'h-8 w-8 shrink-0 rounded-full border border-hairline-strong transition-transform aria-pressed:scale-75 aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-offset-4 aria-pressed:outline-[var(--accent)]',
              )}
              style={{ backgroundColor: hex }}
            />
          ))}
          <label
            className="relative h-8 w-8 shrink-0 cursor-pointer rounded-full focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent)]"
            style={{
              background: 'conic-gradient(#e5484d, #f5d90a, #46a758, #0091ff, #8e4ec6, #e5484d)',
            }}
          >
            <span className="sr-only">Chọn màu khác</span>
            <input
              type="color"
              value={color}
              onChange={(e) => change({ color: e.target.value })}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={undo}
          disabled={!paint}
          className={cn(
            FOCUS,
            'h-8 self-start text-body-sm text-ink-muted hover:text-ink disabled:invisible',
          )}
        >
          Trả về màu gốc
        </button>
      </section>

      <nav aria-label="Bộ sưu tập" className="z-10 shrink-0 border-t border-hairline">
        <ul
          ref={shelf}
          className="relative flex overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth lg:grid lg:grid-cols-9"
        >
          {MODELS.map((m, i) => (
            <li key={m.id} className="w-28 shrink-0 lg:w-auto">
              <button
                type="button"
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  FOCUS,
                  'group relative flex w-full flex-col items-center gap-xxs px-xs pb-sm pt-sm text-caption text-ink-subtle transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-[current=true]:text-ink lg:pb-md',
                )}
              >
                <span className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 group-aria-[current=true]:scale-x-100" />
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh vài KB, không cần tối ưu */}
                <img
                  src={`/figures/${m.id}.webp`}
                  alt=""
                  width={240}
                  height={240}
                  className="h-16 w-16 object-contain opacity-75 transition duration-300 group-hover:opacity-100 group-aria-[current=true]:opacity-100 motion-safe:group-hover:scale-110 lg:h-24 lg:w-24"
                />
                <span className="w-full truncate text-center">{m.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        FOCUS,
        'h-10 w-10 border border-hairline-strong text-body text-ink-muted transition-colors hover:border-[var(--accent)] hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}
