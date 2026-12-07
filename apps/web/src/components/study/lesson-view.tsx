'use client';

import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Fragment, useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { DiagramView } from './diagram';
import {
  exerciseFor,
  readingMinutes,
  type Block,
  type Exercise,
  type InterviewQuestion,
  type Lesson,
  type Track,
} from './lessons';
import { exerciseKey, useSolved } from './progress';
import { FOCUS, IconArrow, IconCheck, lessonHref, practiceHref, trackHref } from './ui';

const EASE = [0.22, 1, 0.36, 1] as const;

// Each block fades up the first time it scrolls into view, and only once, so scrolling back
// through a long lesson does not replay everything.
const reveal = {
  initial: { opacity: 0, y: 10 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -40px 0px' },
  transition: { duration: 0.35, ease: EASE },
};

export function LessonView({ track, index }: { track: Track; index: number }) {
  const solved = useSolved();
  const lesson = track.lessons[index];
  if (!lesson) return null;
  const exercise = exerciseFor(track, lesson);
  const prev = track.lessons[index - 1];
  const next = track.lessons[index + 1];

  return (
    <article className="mx-auto max-w-[760px]">
      <ReadingProgress />

      <header>
        <a
          href={trackHref(track)}
          className={cn(
            'group inline-flex items-center gap-1.5 rounded text-body-sm text-ink-tertiary transition-colors hover:text-ink',
            FOCUS,
          )}
        >
          <IconArrow direction="left" nudge />
          {track.name}
        </a>
        <p className="mt-6 font-mono text-[13px] text-[color:var(--accent)]">
          Lesson {index + 1} of {track.lessons.length} · {readingMinutes(lesson)} min read
          {exercise && (
            <>
              {' · '}
              <a
                href={practiceHref(track, lesson)}
                className={cn('rounded underline-offset-4 hover:underline', FOCUS)}
              >
                Practice
              </a>
            </>
          )}
        </p>
        <h1 className="mt-3 text-[30px] leading-[1.15] tracking-[-0.03em] sm:text-[40px]">
          {lesson.title}
        </h1>
        <p className="mt-4 text-body-lg text-ink-subtle">
          <InlineText text={lesson.summary} />
        </p>
      </header>

      <div className="mt-10 flex flex-col gap-5">
        {lesson.blocks.map((block, i) => (
          <motion.div key={i} {...reveal}>
            <BlockView block={block} />
          </motion.div>
        ))}
      </div>

      <motion.section
        {...reveal}
        aria-labelledby="takeaways"
        className="mt-12 rounded-2xl border border-[color:color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--accent)_8%,transparent)] p-5 sm:p-6"
      >
        <h2 id="takeaways" className="text-[17px] tracking-[-0.01em]">
          Key takeaways
        </h2>
        <ul className="mt-3 flex flex-col gap-2.5">
          {lesson.takeaways.map((item) => (
            <li key={item} className="flex gap-3 text-body-sm text-ink-muted">
              <span className="mt-0.5 text-[color:var(--accent)]">
                <IconCheck />
              </span>
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </motion.section>

      {exercise && (
        <PracticeCard
          track={track}
          lesson={lesson}
          exercise={exercise}
          solved={solved.has(exerciseKey(track, lesson))}
        />
      )}

      {lesson.interview.length > 0 && <Interview questions={lesson.interview} />}

      <nav aria-label="Lessons" className="mt-12 grid gap-3 sm:grid-cols-2">
        {prev ? <PagerLink track={track} lesson={prev} direction="prev" /> : <span />}
        {next ? (
          <PagerLink track={track} lesson={next} direction="next" />
        ) : (
          <a
            href={trackHref(track)}
            className={cn(
              'group rounded-xl border border-hairline-tertiary bg-surface-1 p-4 text-right transition-colors hover:border-hairline-strong',
              FOCUS,
            )}
          >
            <span className="text-[12px] text-ink-tertiary">End of {track.name}</span>
            <span className="mt-1 block text-body-sm font-medium">Back to all lessons</span>
          </a>
        )}
      </nav>
    </article>
  );
}

function PracticeCard({
  track,
  lesson,
  exercise,
  solved,
}: {
  track: Track;
  lesson: Lesson;
  exercise: Exercise;
  solved: boolean;
}) {
  return (
    <motion.a
      {...reveal}
      href={practiceHref(track, lesson)}
      className={cn(
        'group mt-6 flex items-center gap-4 rounded-2xl border border-hairline-tertiary bg-surface-1 p-5 transition-colors hover:border-[color:var(--accent)]',
        FOCUS,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-3 font-mono text-[15px] font-semibold text-[color:var(--accent)]"
      >
        {'{ }'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--accent)]">
          Practice · {exercise.difficulty}
        </span>
        <span className="mt-1 block text-[16px] font-semibold text-ink">{exercise.title}</span>
        <span className="mt-0.5 block text-body-sm text-ink-tertiary">
          {solved
            ? 'Solved. Open it again to try a cleaner solution.'
            : `Write it in JavaScript, run it, and pass ${exercise.tests.length} tests.`}
        </span>
      </span>
      <span
        className={cn(
          'flex shrink-0 items-center gap-1.5 text-body-sm font-medium',
          solved ? 'text-success' : 'text-ink-subtle group-hover:text-ink',
        )}
      >
        {solved ? <IconCheck /> : null}
        {solved ? 'Solved' : 'Start'}
        {!solved && <IconArrow direction="right" nudge />}
      </span>
    </motion.a>
  );
}

function Interview({ questions }: { questions: InterviewQuestion[] }) {
  return (
    <motion.section {...reveal} aria-labelledby="interview" className="mt-12">
      <h2 id="interview" className="text-[22px] tracking-[-0.02em]">
        In the interview
      </h2>
      <p className="mt-1.5 text-body-sm text-ink-tertiary">
        Questions you may be asked on this topic. Try answering out loud before opening one.
      </p>
      <div className="mt-5 flex flex-col gap-2">
        {questions.map((q, i) => (
          <InterviewItem key={q.question} number={i + 1} item={q} />
        ))}
      </div>
    </motion.section>
  );
}

function InterviewItem({ number, item }: { number: number; item: InterviewQuestion }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div
      className={cn(
        'rounded-xl border bg-surface-1 transition-colors',
        open ? 'border-hairline-strong' : 'border-hairline-tertiary',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn('flex w-full items-start gap-3 rounded-xl p-4 text-left', FOCUS)}
      >
        <span className="pt-0.5 font-mono text-[12px] text-[color:var(--accent)]">Q{number}</span>
        <span className="flex-1 text-body-sm font-medium text-ink">
          <InlineText text={item.question} />
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="mt-0.5 text-ink-tertiary"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="border-t border-hairline-tertiary px-4 pb-4 pl-[46px] pt-3 text-body-sm leading-[1.7] text-ink-muted">
              <InlineText text={item.answer} />
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PagerLink({
  track,
  lesson,
  direction,
}: {
  track: Track;
  lesson: Lesson;
  direction: 'prev' | 'next';
}) {
  const isNext = direction === 'next';
  return (
    <a
      href={lessonHref(track, lesson)}
      className={cn(
        'group rounded-xl border border-hairline-tertiary bg-surface-1 p-4 transition-colors hover:border-hairline-strong',
        isNext && 'text-right',
        FOCUS,
      )}
    >
      <span
        className={cn(
          'flex items-center gap-1.5 text-[12px] text-ink-tertiary',
          isNext && 'justify-end',
        )}
      >
        {!isNext && <IconArrow direction="left" nudge />}
        {isNext ? 'Next' : 'Previous'}
        {isNext && <IconArrow direction="right" nudge />}
      </span>
      <span className="mt-1 block text-body-sm font-medium group-hover:text-[color:var(--accent)]">
        {lesson.title}
      </span>
    </a>
  );
}

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-30 h-[3px] origin-left bg-[color:var(--accent)]"
    />
  );
}

export function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'p':
      return (
        <p className="text-body leading-[1.75] text-ink-muted">
          <InlineText text={block.text} />
        </p>
      );
    case 'h':
      return (
        <h2 className="pt-4 text-[22px] leading-snug tracking-[-0.02em]">
          <InlineText text={block.text} />
        </h2>
      );
    case 'list':
      return (
        <ul className="flex flex-col gap-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-body leading-[1.7] text-ink-muted">
              <span
                aria-hidden="true"
                className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]"
              />
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'note':
      return (
        <aside className="rounded-xl bg-surface-1 px-4 py-3.5 text-body-sm leading-[1.7] text-ink-muted">
          <span className="mr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--accent)]">
            Note
          </span>
          <InlineText text={block.text} />
        </aside>
      );
    case 'example':
      return (
        <aside className="rounded-2xl border border-hairline-tertiary bg-surface-1 p-5">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--accent)]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
            </svg>
            Real-world example
          </p>
          <p className="mt-2 text-[16px] font-semibold text-ink">
            <InlineText text={block.title} />
          </p>
          <p className="mt-2 text-body-sm leading-[1.7] text-ink-muted">
            <InlineText text={block.text} />
          </p>
        </aside>
      );
    case 'diagram':
      return <DiagramView diagram={block} />;
    case 'code':
      return (
        <figure className="overflow-hidden rounded-xl border border-hairline-tertiary bg-surface-1">
          <figcaption className="border-b border-hairline-tertiary px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
            {block.lang}
          </figcaption>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.65] text-ink-muted">
            <code>{block.code.trim()}</code>
          </pre>
        </figure>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-xl border border-hairline-tertiary">
          <table className="w-full min-w-[480px] border-collapse text-left text-body-sm">
            <thead className="bg-surface-1">
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} className="px-4 py-2.5 font-semibold text-ink">
                    <InlineText text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-hairline-tertiary">
                  {row.map((cell, c) => (
                    <td key={c} className="px-4 py-2.5 align-top text-ink-muted">
                      <InlineText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

// Text between two backticks renders as code; see the convention in lessons/types.ts.
export function InlineText({ text }: { text: string }) {
  const parts = text.split('`');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code
            key={i}
            className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[0.88em] text-ink"
          >
            {part}
          </code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
