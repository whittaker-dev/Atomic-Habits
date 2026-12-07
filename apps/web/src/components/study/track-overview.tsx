'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { InlineText } from './lesson-view';
import { readingMinutes, TRACKS, type Track } from './lessons';
import { FOCUS, IconArrow, IconExternal, lessonHref } from './ui';

// Lessons appear one after another from the top, each a short beat after the last.
const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

export function TrackOverview({ track }: { track: Track }) {
  const position = TRACKS.findIndex((t) => t.id === track.id) + 1;
  const totalMinutes = track.lessons.reduce((sum, lesson) => sum + readingMinutes(lesson), 0);

  return (
    <div>
      <header className="max-w-[720px]">
        <p className="font-mono text-[13px] text-[color:var(--accent)]">
          Track {position} of {TRACKS.length} · {track.lessons.length} lessons · about{' '}
          {totalMinutes} min
        </p>
        <h1 className="mt-3 text-[36px] leading-[1.05] tracking-[-0.035em] sm:text-[52px]">
          {track.name}
        </h1>
        <p className="mt-4 text-body-lg text-ink-subtle">{track.tagline}</p>
      </header>

      <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1fr)_280px]">
        <motion.ol variants={list} initial="hidden" animate="show" className="flex flex-col gap-3">
          {track.lessons.map((lesson, index) => (
            <motion.li key={lesson.slug} variants={item}>
              <a
                href={lessonHref(track, lesson)}
                className={cn(
                  'group flex gap-4 rounded-2xl border border-hairline-tertiary bg-surface-1 p-5 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[color:color-mix(in_srgb,var(--accent)_45%,transparent)] hover:bg-surface-2 motion-reduce:transform-none sm:gap-5 sm:p-6',
                  FOCUS,
                )}
              >
                <span className="w-7 shrink-0 pt-0.5 font-mono text-[14px] text-[color:var(--accent)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-semibold leading-snug tracking-[-0.01em]">
                    {lesson.title}
                  </span>
                  <span className="mt-1.5 block text-body-sm text-ink-subtle">
                    <InlineText text={lesson.summary} />
                  </span>
                  <span className="mt-3 block font-mono text-[12px] text-ink-tertiary">
                    {readingMinutes(lesson)} min read
                  </span>
                </span>
                <span className="self-center text-ink-tertiary transition-colors group-hover:text-[color:var(--accent)]">
                  <IconArrow direction="right" nudge />
                </span>
              </a>
            </motion.li>
          ))}
        </motion.ol>

        <aside className="xl:sticky xl:top-12 xl:self-start">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-tertiary">
            Further reading
          </h2>
          <ul className="mt-3 flex flex-col">
            {track.resources.map((resource) => (
              <li key={resource.href} className="border-b border-hairline-tertiary last:border-0">
                <a
                  href={resource.href}
                  target="_blank"
                  rel="noreferrer"
                  className={cn('group block rounded-md py-3', FOCUS)}
                >
                  <span className="flex items-start justify-between gap-3 text-body-sm font-medium text-ink group-hover:text-[color:var(--accent)]">
                    {resource.label}
                    <IconExternal />
                  </span>
                  <span className="mt-0.5 block text-[13px] text-ink-tertiary">
                    {resource.note}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
