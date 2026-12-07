'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { PasswordGate, useUnlock } from './gate';
import { LessonView } from './lesson-view';
import { exerciseFor, TRACKS, type Track } from './lessons';
import { PracticeView } from './practice-view';
import { exerciseKey, useSolved } from './progress';
import { TrackOverview } from './track-overview';
import { FOCUS, IconCheck, IconLock, lessonHref, trackHref } from './ui';

// A private study page for four tracks: AI Engineer, Design System, Architecture, and Data
// Structures & Algorithms. Each track is an
// ordered list of lessons; each lesson ends with takeaways and interview questions. It uses the app's
// dark tokens, and every track has its own accent colour (--accent) so you always know where you are.

const EASE = [0.22, 1, 0.36, 1] as const;

export function Notebook() {
  const { status, unlock, lock } = useUnlock();

  // reducedMotion="user": people who turned on "reduce motion" in their OS keep the fades but lose
  // the movement.
  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}

type Route = { track: Track; lessonIndex: number | null; practice: boolean };

function parseRoute(hash: string): Route {
  const [trackId, slug, sub] = hash.replace(/^#/, '').split('/');
  const track = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];
  if (!slug) return { track, lessonIndex: null, practice: false };
  const index = track.lessons.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) return { track, lessonIndex: null, practice: false };
  return { track, lessonIndex: index, practice: sub === 'practice' };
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
  const { track, lessonIndex, practice } = useHashRoute();
  const lesson = lessonIndex === null ? undefined : track.lessons[lessonIndex];
  const exercise = lesson && practice ? exerciseFor(track, lesson) : undefined;
  const pageKey = `${track.id}/${lessonIndex ?? 'overview'}${exercise ? '/practice' : ''}`;

  return (
    <div
      style={{ '--accent': track.accent } as CSSProperties}
      className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[280px_minmax(0,1fr)]"
    >
      <Sidebar track={track} lessonIndex={lessonIndex} onLock={onLock} />
      <MobileHeader track={track} onLock={onLock} />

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
            {lessonIndex === null || !lesson ? (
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

function Sidebar({
  track,
  lessonIndex,
  onLock,
}: {
  track: Track;
  lessonIndex: number | null;
  onLock: () => void;
}) {
  const solved = useSolved();
  return (
    <aside className="sticky top-0 hidden h-screen flex-col border-r border-hairline-tertiary bg-surface-1 lg:flex">
      <div className="px-6 pt-7">
        <Brand />
      </div>

      <nav aria-label="Tracks" className="mt-8 flex-1 overflow-y-auto px-3 pb-4">
        {TRACKS.map((t) => {
          const active = t.id === track.id;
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
                {active && (
                  <motion.span
                    layoutId="track-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-surface-3"
                  />
                )}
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

      <div className="border-t border-hairline-tertiary p-3">
        <LockButton onLock={onLock} />
      </div>
    </aside>
  );
}

function MobileHeader({ track, onLock }: { track: Track; onLock: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-hairline-tertiary bg-canvas/90 px-4 pb-3 pt-4 backdrop-blur lg:hidden">
      <div className="flex items-center justify-between">
        <Brand />
        <LockButton onLock={onLock} compact />
      </div>
      <nav aria-label="Tracks" className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4">
        {TRACKS.map((t) => {
          const active = t.id === track.id;
          return (
            <a
              key={t.id}
              href={trackHref(t)}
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
  return (
    <a href={trackHref(TRACKS[0])} className={cn('block rounded', FOCUS)}>
      <span className="block text-[17px] font-bold tracking-[-0.02em]">Engineering Study</span>
      <span className="mt-0.5 hidden text-[12px] text-ink-tertiary lg:block">
        AI · Design Systems · Architecture · DSA
      </span>
    </a>
  );
}

function LockButton({ onLock, compact = false }: { onLock: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onLock}
      aria-label={compact ? 'Lock' : undefined}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg text-body-sm text-ink-tertiary transition-colors hover:bg-surface-2 hover:text-ink',
        FOCUS,
        compact ? 'w-auto p-2' : 'px-3 py-2.5',
      )}
    >
      <IconLock />
      {!compact && 'Lock'}
    </button>
  );
}
