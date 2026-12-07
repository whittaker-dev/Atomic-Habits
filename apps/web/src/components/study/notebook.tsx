'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { PasswordGate, useUnlock } from './gate';
import { LessonView } from './lesson-view';
import { LogoMark, logoDataUrl } from './logos';
import { exerciseFor, TRACKS, type Track } from './lessons';
import { PracticeView } from './practice-view';
import { exerciseKey, useSolved } from './progress';
import { RoadmapView } from './roadmap-view';
import { ROADMAPS, type Roadmap } from './roadmaps';
import { FONT_SCALE, useResolvedTheme, useSettings } from './settings';
import { SettingsDialog } from './settings-dialog';
import { TrackOverview } from './track-overview';
import { FOCUS, IconCheck, IconLock, lessonHref, roadmapHref, trackHref } from './ui';

// A private study page. At the top, roadmaps (Frontend, Backend, Full-stack) show the order to learn
// things in; below them, four tracks (AI Engineer, Design System, Architecture, Data Structures &
// Algorithms) are ordered lists of lessons with takeaways, interview questions and practice. It uses
// the app's tokens with a light override (study-light.css), and every roadmap and track has its own
// accent colour (--accent) so you always know where you are.

const EASE = [0.22, 1, 0.36, 1] as const;

export function Notebook() {
  const { status, unlock, lock } = useUnlock();

  // reducedMotion="user": people who turned on "reduce motion" in their OS keep the fades but lose
  // the movement.
  return (
    <MotionConfig reducedMotion="user">
      <StudyShell>
        {status === 'checking' ? (
          <div className="min-h-screen bg-canvas" />
        ) : (
          <AnimatePresence mode="wait">
            {status === 'locked' ? (
              <PasswordGate key="gate" onUnlock={unlock} />
            ) : (
              <motion.div
                key="notebook"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <NotebookView onLock={lock} />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </StudyShell>
    </MotionConfig>
  );
}

// Applies the reader settings to everything inside: the theme (study-light.css overrides the app's
// dark tokens; dark simply leaves them alone), the text size (by scaling the body text tokens), and
// the chosen logo as the browser tab icon.
function StudyShell({ children }: { children: ReactNode }) {
  const [settings] = useSettings();
  const theme = useResolvedTheme();
  const scale = FONT_SCALE[settings.fontSize];

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = logoDataUrl(settings.logo);
    // Browsers use the last icon link in <head>, so this one wins while /study is open and the
    // site's own icon comes back when it is removed.
    document.head.appendChild(link);
    return () => link.remove();
  }, [settings.logo]);

  return (
    <div
      className={theme === 'light' ? 'study-light' : 'study-dark'}
      style={
        {
          colorScheme: theme,
          '--study-font-scale': scale,
          '--text-body': `${16 * scale}px`,
          '--text-body-sm': `${14 * scale}px`,
          '--text-body-lg': `${18 * scale}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

type Route =
  | { kind: 'roadmap'; roadmap: Roadmap }
  | { kind: 'track'; track: Track; lessonIndex: number | null; practice: boolean };

function parseRoute(hash: string): Route {
  const [first, slug, sub] = hash.replace(/^#/, '').split('/');
  if (first === 'roadmap') {
    return { kind: 'roadmap', roadmap: ROADMAPS.find((r) => r.id === slug) ?? ROADMAPS[0] };
  }
  const track = TRACKS.find((t) => t.id === first);
  // No hash, or one we do not know: open the first item in the sidebar.
  if (!track) return { kind: 'roadmap', roadmap: ROADMAPS[0] };
  if (!slug) return { kind: 'track', track, lessonIndex: null, practice: false };
  const index = track.lessons.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) return { kind: 'track', track, lessonIndex: null, practice: false };
  return { kind: 'track', track, lessonIndex: index, practice: sub === 'practice' };
}

function useHashRoute(): Route {
  // Safe to read window here: this only mounts after the unlock check, which runs in the browser.
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return useMemo(() => parseRoute(hash), [hash]);
}

function NotebookView({ onLock }: { onLock: () => void }) {
  const theme = useResolvedTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const route = useHashRoute();
  const roadmap = route.kind === 'roadmap' ? route.roadmap : null;
  const track = route.kind === 'track' ? route.track : null;
  const lessonIndex = route.kind === 'track' ? route.lessonIndex : null;
  const lesson = track && lessonIndex !== null ? track.lessons[lessonIndex] : undefined;
  const exercise =
    track && lesson && route.kind === 'track' && route.practice
      ? exerciseFor(track, lesson)
      : undefined;
  const activeId = roadmap ? `roadmap/${roadmap.id}` : (track?.id ?? '');
  const pageKey = `${activeId}/${lessonIndex ?? 'overview'}${exercise ? '/practice' : ''}`;

  return (
    <div
      style={{ '--accent': accentFor((roadmap ?? track)?.accent, theme) } as CSSProperties}
      className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[280px_minmax(0,1fr)]"
    >
      <Sidebar
        activeId={activeId}
        lessonIndex={lessonIndex}
        onLock={onLock}
        onSettings={() => setSettingsOpen(true)}
      />
      <MobileHeader activeId={activeId} onLock={onLock} onSettings={() => setSettingsOpen(true)} />
      <AnimatePresence>
        {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>

      <main
        className={cn(
          'mx-auto w-full px-4 sm:px-6',
          // The practice screen fills the viewport beside the sidebar; reading pages keep a column.
          exercise ? 'pb-10 pt-6 lg:pb-6' : 'max-w-[1120px] pb-24 pt-8 lg:px-10 lg:pt-14',
        )}
      >
        {/* Old page leaves, then we jump to the top, then the new page comes in. Jumping before the
            exit finishes would show the old page scrolled to a random spot. */}
        <AnimatePresence
          mode="wait"
          onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}
        >
          <motion.div
            key={pageKey}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            {roadmap ? (
              <RoadmapView roadmap={roadmap} />
            ) : !track ? null : lessonIndex === null || !lesson ? (
              <TrackOverview track={track} />
            ) : exercise ? (
              <PracticeView track={track} lesson={lesson} index={lessonIndex} exercise={exercise} />
            ) : (
              <LessonView track={track} index={lessonIndex} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// Accents are picked to read on the light theme; on dark they are mixed toward white so text in the
// accent colour stays readable.
function accentFor(accent: string | undefined, theme: 'light' | 'dark') {
  if (!accent) return undefined;
  return theme === 'dark' ? `color-mix(in srgb, ${accent} 55%, white)` : accent;
}

function Sidebar({
  activeId,
  lessonIndex,
  onLock,
  onSettings,
}: {
  /** `roadmap/<id>` or a track id. */
  activeId: string;
  lessonIndex: number | null;
  onLock: () => void;
  onSettings: () => void;
}) {
  const solved = useSolved();
  return (
    <aside className="sticky top-0 hidden h-screen flex-col border-r border-hairline-tertiary bg-surface-1 lg:flex">
      <div className="px-6 pt-7">
        <Brand />
      </div>

      <nav aria-label="Study" className="mt-8 flex-1 overflow-y-auto px-3 pb-4">
        <GroupLabel>Roadmaps</GroupLabel>
        {ROADMAPS.map((r) => {
          const active = activeId === `roadmap/${r.id}`;
          return (
            <a
              key={r.id}
              href={roadmapHref(r)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-body-sm transition-colors',
                FOCUS,
                active ? 'text-ink' : 'text-ink-subtle hover:text-ink',
              )}
            >
              {active && <ActivePill />}
              <span
                className="relative h-2 w-2 shrink-0 rotate-45 rounded-[2px]"
                style={{ backgroundColor: r.accent }}
              />
              <span className="relative flex-1 font-semibold">{r.name}</span>
              <span className="relative font-mono text-[12px] text-ink-tertiary">
                {r.stages.length}
              </span>
            </a>
          );
        })}

        <GroupLabel className="mt-6">Tracks</GroupLabel>
        {TRACKS.map((t) => {
          const active = t.id === activeId;
          return (
            <div key={t.id} className="mb-1">
              <a
                href={trackHref(t)}
                aria-current={active && lessonIndex === null ? 'page' : undefined}
                style={{ '--dot': t.accent } as CSSProperties}
                className={cn(
                  'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-body-sm transition-colors',
                  FOCUS,
                  active ? 'text-ink' : 'text-ink-subtle hover:text-ink',
                )}
              >
                {active && <ActivePill />}
                <span className="relative h-2 w-2 shrink-0 rounded-full bg-[color:var(--dot)]" />
                <span className="relative flex-1 font-semibold">{t.name}</span>
                <span className="relative font-mono text-[12px] text-ink-tertiary">
                  {t.lessons.length}
                </span>
              </a>

              <AnimatePresence initial={false}>
                {active && (
                  <motion.ol
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="overflow-hidden"
                  >
                    {t.lessons.map((lesson, i) => {
                      const current = i === lessonIndex;
                      return (
                        <li key={lesson.slug}>
                          <a
                            href={lessonHref(t, lesson)}
                            aria-current={current ? 'page' : undefined}
                            className={cn(
                              'relative ml-4 flex gap-2.5 rounded-md py-1.5 pl-4 pr-2 text-[13px] leading-snug transition-colors',
                              FOCUS,
                              current ? 'text-ink' : 'text-ink-tertiary hover:text-ink-muted',
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-0 left-0 w-px bg-hairline"
                            />
                            {current && (
                              <motion.span
                                layoutId="lesson-marker"
                                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                                className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-[color:var(--accent)]"
                              />
                            )}
                            <span className="w-4 shrink-0 font-mono text-[11px] leading-[1.6]">
                              {i + 1}
                            </span>
                            <span className="flex-1">{lesson.title}</span>
                            {solved.has(exerciseKey(t, lesson)) && (
                              <span className="mt-px text-success">
                                <IconCheck />
                                <span className="sr-only">Practice solved</span>
                              </span>
                            )}
                          </a>
                        </li>
                      );
                    })}
                  </motion.ol>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      <div className="grid grid-cols-2 gap-1 border-t border-hairline-tertiary p-3">
        <FooterButton onClick={onSettings} icon={<IconSettings />} label="Settings" />
        <FooterButton onClick={onLock} icon={<IconLock />} label="Lock" />
      </div>
    </aside>
  );
}

// One pill shared by roadmaps and tracks (same layoutId), so it slides between the two groups.
function ActivePill() {
  return (
    <motion.span
      layoutId="track-pill"
      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
      className="absolute inset-0 rounded-lg bg-surface-3"
    />
  );
}

function GroupLabel({ children, className }: { children: string; className?: string }) {
  return (
    <p
      className={cn(
        'mb-1.5 px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-tertiary',
        className,
      )}
    >
      {children}
    </p>
  );
}

const NAV_ITEMS = [
  ...ROADMAPS.map((r) => ({ id: `roadmap/${r.id}`, name: r.name, href: roadmapHref(r) })),
  ...TRACKS.map((t) => ({ id: t.id, name: t.name, href: trackHref(t) })),
];

function MobileHeader({
  activeId,
  onLock,
  onSettings,
}: {
  activeId: string;
  onLock: () => void;
  onSettings: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-hairline-tertiary bg-canvas/90 px-4 pb-3 pt-4 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between">
        <Brand />
        <div className="flex gap-1">
          <FooterButton onClick={onSettings} icon={<IconSettings />} label="Settings" compact />
          <FooterButton onClick={onLock} icon={<IconLock />} label="Lock" compact />
        </div>
      </div>
      <nav aria-label="Study" className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4">
        {NAV_ITEMS.map((t) => {
          const active = t.id === activeId;
          return (
            <a
              key={t.id}
              href={t.href}
              className={cn(
                'relative shrink-0 rounded-full px-3.5 py-1.5 text-body-sm font-medium transition-colors',
                FOCUS,
                active ? 'text-ink' : 'text-ink-subtle',
              )}
            >
              {active && (
                <motion.span
                  layoutId="track-tab"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  className="absolute inset-0 rounded-full border border-[color:var(--accent)] bg-surface-2"
                />
              )}
              <span className="relative">{t.name}</span>
            </a>
          );
        })}
      </nav>
    </header>
  );
}

function Brand() {
  const [{ logo }] = useSettings();
  return (
    <a href={roadmapHref(ROADMAPS[0])} className={cn('flex items-center gap-3 rounded', FOCUS)}>
      <LogoMark id={logo} size={34} />
      <span>
        <span className="block text-[17px] font-bold leading-tight tracking-[-0.02em]">
          Engineering Study
        </span>
        <span className="mt-0.5 hidden text-[12px] text-ink-tertiary lg:block">
          Roadmaps, tracks and practice
        </span>
      </span>
    </a>
  );
}

function FooterButton({
  onClick,
  icon,
  label,
  compact = false,
}: {
  onClick: () => void;
  icon: ReactNode;
  label: string;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={compact ? label : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg text-body-sm text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink',
        FOCUS,
        compact ? 'w-auto p-2' : 'px-3 py-2.5',
      )}
    >
      {icon}
      {!compact && label}
    </button>
  );
}

function IconSettings() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 7h9M17 7h3M4 17h3M11 17h9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="15" cy="7" r="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9" cy="17" r="2" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
