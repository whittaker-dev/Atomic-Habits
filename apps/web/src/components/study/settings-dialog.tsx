'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { LOGOS, LogoMark } from './logos';
import { FONT_SCALE, useSettings, type FontSize, type ThemeChoice } from './settings';
import { FOCUS } from './ui';

// Reader settings: theme, logo and text size. Changes apply as soon as you pick them; there is no
// save button. It is a native <dialog> opened with showModal(), which gives focus trapping, Escape
// to close and an inert page behind it for free. The parent mounts it inside AnimatePresence, so it
// can animate out before it is removed.

const EASE = [0.22, 1, 0.36, 1] as const;

const THEME_OPTIONS: { id: ThemeChoice; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

const SIZE_OPTIONS: { id: FontSize; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'default', label: 'Default' },
  { id: 'large', label: 'Large' },
  { id: 'larger', label: 'Larger' },
];

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [settings, update] = useSettings();

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="settings-title"
      // Escape: let the parent unmount us (with the exit animation) instead of closing instantly.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click whose target is the <dialog> itself landed on the backdrop, outside the panel.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[calc(100vh-32px)] w-[min(560px,calc(100vw-32px))] overflow-visible bg-transparent p-0 text-ink backdrop:bg-[rgba(9,9,11,0.45)]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.22, ease: EASE }}
        className="max-h-[calc(100vh-32px)] overflow-y-auto rounded-2xl border border-hairline-tertiary bg-surface-1 shadow-[0_24px_64px_rgba(0,0,0,0.18)]"
      >
        <header className="flex items-center justify-between border-b border-hairline-tertiary px-6 py-4">
          <h2 id="settings-title" className="text-[18px] tracking-[-0.01em]">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className={cn(
              'rounded-lg p-1.5 text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink',
              FOCUS,
            )}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="flex flex-col gap-7 px-6 py-6">
          <Section title="Theme">
            <div role="radiogroup" aria-label="Theme" className="grid grid-cols-3 gap-3">
              {THEME_OPTIONS.map((option) => (
                <Option
                  key={option.id}
                  selected={settings.theme === option.id}
                  onSelect={() => update({ theme: option.id })}
                  label={option.label}
                >
                  <ThemePreview theme={option.id} />
                </Option>
              ))}
            </div>
          </Section>

          <Section title="Logo" note="Shown in the sidebar and as the browser tab icon.">
            <div role="radiogroup" aria-label="Logo" className="grid grid-cols-4 gap-3">
              {LOGOS.map((logo) => (
                <Option
                  key={logo.id}
                  selected={settings.logo === logo.id}
                  onSelect={() => update({ logo: logo.id })}
                  label={logo.name}
                >
                  <span className="flex h-[72px] items-center justify-center rounded-lg bg-surface-2">
                    <motion.span
                      animate={{ scale: settings.logo === logo.id ? 1.08 : 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    >
                      <LogoMark id={logo.id} size={44} />
                    </motion.span>
                  </span>
                </Option>
              ))}
            </div>
          </Section>

          <Section title="Text size">
            <div
              role="radiogroup"
              aria-label="Text size"
              className="grid grid-cols-4 gap-1 rounded-xl bg-surface-2 p-1"
            >
              {SIZE_OPTIONS.map((option) => {
                const selected = settings.fontSize === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => update({ fontSize: option.id })}
                    className={cn(
                      'relative flex flex-col items-center gap-0.5 rounded-lg px-2 py-2 transition-colors',
                      FOCUS,
                      selected ? 'text-ink' : 'text-ink-tertiary hover:text-ink-muted',
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="font-size-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-surface-1 shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative font-semibold leading-none"
                      style={{ fontSize: `${16 * FONT_SCALE[option.id]}px` }}
                    >
                      Aa
                    </span>
                    <span className="relative text-[12px]">{option.label}</span>
                  </button>
                );
              })}
            </div>
            {/* Uses the body text token, which the settings scale, so this is the real result. */}
            <p className="mt-3 rounded-xl border border-hairline-tertiary px-4 py-3 text-body leading-[1.7] text-ink-muted">
              A hash map turns a slow scan into a single lookup, which is why it solves so many
              interview problems.
            </p>
          </Section>
        </div>
      </motion.div>
    </dialog>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-tertiary">
        {title}
      </h3>
      {note && <p className="mt-1 text-[13px] text-ink-tertiary">{note}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Option({
  selected,
  onSelect,
  label,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn('group flex flex-col items-center gap-2 rounded-xl text-center', FOCUS)}
    >
      <span
        className={cn(
          'block w-full rounded-xl p-1 ring-2 transition-[box-shadow,transform] duration-200 group-hover:-translate-y-0.5 motion-reduce:transform-none',
          selected ? 'ring-[color:var(--accent)]' : 'ring-transparent',
        )}
      >
        {children}
      </span>
      <span className={cn('text-[13px]', selected ? 'font-semibold text-ink' : 'text-ink-subtle')}>
        {label}
      </span>
    </button>
  );
}

// A tiny drawing of a page in each theme. System shows both halves, split on the diagonal.
function ThemePreview({ theme }: { theme: ThemeChoice }) {
  const light = { bg: '#fafafa', panel: '#ffffff', line: '#d4d4d8', edge: '#e4e4e7' };
  const dark = { bg: '#121212', panel: '#1f1f1f', line: '#4d4d4d', edge: '#2a2a2a' };
  const page = (c: typeof light) => (
    <>
      <rect width="120" height="72" fill={c.bg} />
      <rect x="0" y="0" width="30" height="72" fill={c.panel} />
      <rect x="6" y="10" width="16" height="4" rx="2" fill={c.line} />
      <rect x="6" y="20" width="12" height="3" rx="1.5" fill={c.line} />
      <rect x="6" y="27" width="14" height="3" rx="1.5" fill={c.line} />
      <rect x="38" y="10" width="74" height="52" rx="6" fill={c.panel} stroke={c.edge} />
      <rect x="46" y="20" width="40" height="5" rx="2.5" fill="var(--accent)" />
      <rect x="46" y="31" width="56" height="3" rx="1.5" fill={c.line} />
      <rect x="46" y="38" width="50" height="3" rx="1.5" fill={c.line} />
    </>
  );
  return (
    <svg viewBox="0 0 120 72" className="block w-full rounded-lg" aria-hidden="true">
      {theme === 'dark' ? page(dark) : page(light)}
      {theme === 'system' && (
        <>
          <clipPath id="system-half">
            <polygon points="120,0 120,72 40,72" />
          </clipPath>
          <g clipPath="url(#system-half)">{page(dark)}</g>
        </>
      )}
    </svg>
  );
}
