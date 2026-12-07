'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { TRACKS } from './lessons';
import { StageArt } from './roadmap-icons';
import type { Roadmap, RoadmapLane, RoadmapStage, RoadmapTopic } from './roadmaps';
import { FOCUS, IconArrow, IconCheck, lessonHref, trackHref } from './ui';

// A roadmap is drawn as one vertical path: numbered stops on a spine, a card per stage, alternating
// left and right on wide screens. The spine fills with the accent colour as you scroll, so the
// diagram doubles as a progress bar for how far down the path you have read. Each stage has a line
// illustration that draws itself in, and a strip of the same illustrations at the top is the map of
// the whole path. Text is kept to titles, topics and one goal line per stage.

const EASE = [0.22, 1, 0.36, 1] as const;

const inView = { once: true, margin: '0px 0px -80px 0px' } as const;

export function RoadmapView({ roadmap }: { roadmap: Roadmap }) {
  const pathRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: pathRef, offset: ['start 75%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <div className="mx-auto max-w-[1040px]">
      <header className="max-w-[720px]">
        <p className="font-mono text-[13px] text-[color:var(--accent)]">
          Roadmap · {roadmap.stages.length} stages
        </p>
        <h1 className="mt-3 text-[32px] leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
          {roadmap.name} developer
        </h1>
        <p className="mt-4 text-body-lg text-ink-subtle">{roadmap.tagline}</p>
        <Legend />
      </header>

      <StageMap roadmap={roadmap} />

      <ol ref={pathRef} className="relative mt-12 flex flex-col gap-10 lg:gap-6">
        {/* The spine: a grey track with the accent fill drawn over it. */}
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-[19px] top-0 w-[2px] rounded-full bg-hairline lg:left-1/2 lg:-ml-px"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: fill }}
          className="absolute bottom-0 left-[19px] top-0 w-[2px] origin-top rounded-full bg-[color:var(--accent)] lg:left-1/2 lg:-ml-px"
        />

        {roadmap.stages.map((stage, i) => (
          <StageItem
            key={stage.title}
            stage={stage}
            index={i}
            // Alternating cards overlap vertically, so the empty space opposite each card is used.
            // Not next to a full-width (lanes) card, which has nothing to overlap with.
            tuck={i > 0 && !('lanes' in stage) && !('lanes' in roadmap.stages[i - 1]!)}
          />
        ))}
      </ol>

      <Finish />
    </div>
  );
}

function stageId(index: number) {
  return `roadmap-stage-${index + 1}`;
}

// The whole path at a glance: every stage's illustration on one line. A button rather than a link,
// because the URL hash is already used for routing; it scrolls to the stage instead.
function StageMap({ roadmap }: { roadmap: Roadmap }) {
  return (
    <nav aria-label="Stages" className="-mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ol className="relative flex w-max items-start pb-2">
        <span
          aria-hidden="true"
          className="absolute left-10 right-10 top-[24px] h-[2px] rounded-full bg-hairline"
        />
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
          className="absolute left-10 right-10 top-[24px] h-[2px] origin-left rounded-full bg-[color:var(--accent)]"
        />
        {roadmap.stages.map((stage, i) => (
          // relative: positioned, so each item paints above the absolutely placed line.
          <motion.li
            key={stage.title}
            className="relative"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 + i * 0.06, ease: EASE }}
          >
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(stageId(i))
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className={cn(
                'group flex w-[80px] flex-col items-center gap-2 rounded-xl text-center',
                FOCUS,
              )}
            >
              {/* An opaque ring around the tile hides the line running behind it. */}
              <span className="rounded-2xl bg-canvas px-1 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transform-none">
                <StageArt icon={stage.icon} size={48} draw={false} />
              </span>
              <span className="text-[11.5px] leading-tight text-ink-tertiary transition-colors group-hover:text-ink">
                {stage.title}
              </span>
            </button>
          </motion.li>
        ))}
      </ol>
    </nav>
  );
}

function Legend() {
  return (
    <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-tertiary">
      <li className="flex items-center gap-2">
        <span className={cn(CHIP_BASE, CHIP_STYLE.core, 'px-2 py-0.5 text-[12px]')}>Topic</span>
        Learn it
      </li>
      <li className="flex items-center gap-2">
        <span className={cn(CHIP_BASE, CHIP_STYLE.pick, 'px-2 py-0.5 text-[12px]')}>Option</span>
        Pick one
      </li>
      <li className="flex items-center gap-2">
        <span className={cn(CHIP_BASE, CHIP_STYLE.optional, 'px-2 py-0.5 text-[12px]')}>Extra</span>
        Optional
      </li>
      <li className="flex items-center gap-2">
        <span className="text-[color:var(--accent)]">
          <IconArrow direction="right" />
        </span>
        Has a lesson here
      </li>
    </ul>
  );
}

function StageItem({ stage, index, tuck }: { stage: RoadmapStage; index: number; tuck: boolean }) {
  const wide = 'lanes' in stage;
  const right = index % 2 === 1;

  return (
    <li
      id={stageId(index)}
      className={cn(
        'relative scroll-mt-24 pl-14 lg:grid lg:grid-cols-2 lg:gap-x-16 lg:pl-0',
        tuck && 'lg:-mt-24',
      )}
    >
      {/* Positioned by a plain wrapper: framer-motion writes its own transform on the circle, which
          would wipe out a Tailwind translate on the same element. */}
      <div className="absolute left-0 top-4 lg:left-1/2 lg:-ml-5">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={inView}
          transition={{ type: 'spring', stiffness: 380, damping: 20 }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--accent)] font-mono text-[14px] font-semibold text-canvas ring-[6px] ring-canvas"
        >
          {index + 1}
        </motion.span>
      </div>

      <motion.article
        initial={{ opacity: 0, x: wide ? 0 : right ? 28 : -28, y: wide ? 20 : 0 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={inView}
        transition={{ duration: 0.5, ease: EASE }}
        className={cn(
          'rounded-2xl border border-hairline-tertiary bg-surface-1 p-5 sm:p-6',
          wide
            ? 'lg:col-span-2 lg:mt-14'
            : right
              ? 'lg:col-start-2'
              : 'lg:col-start-1 lg:text-right',
        )}
      >
        <div className={cn('flex items-center gap-4', !right && !wide && 'lg:flex-row-reverse')}>
          <StageArt icon={stage.icon} />
          <h2 className="text-[20px] leading-snug tracking-[-0.02em]">{stage.title}</h2>
        </div>

        {'lanes' in stage ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {stage.lanes.map((lane, i) => (
              <Lane key={lane.title} lane={lane} fromLeft={i === 0} />
            ))}
          </div>
        ) : (
          <Topics topics={stage.topics} alignEnd={!right && !wide} />
        )}

        <p
          className={cn(
            'mt-4 flex items-start gap-2 text-body-sm text-ink-muted',
            !right && !wide && 'lg:flex-row-reverse',
          )}
        >
          <span className="mt-0.5 shrink-0 text-[color:var(--accent)]">
            <IconCheck />
          </span>
          <span>
            <span className="font-semibold text-ink">You can now: </span>
            {stage.outcome}
          </span>
        </p>
      </motion.article>
    </li>
  );
}

function Lane({ lane, fromLeft }: { lane: RoadmapLane; fromLeft: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: fromLeft ? -16 : 16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={inView}
      transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
      className="rounded-xl bg-surface-2 p-4"
    >
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--accent)]">
        {lane.title}
      </p>
      <Topics topics={lane.topics} alignEnd={false} compact />
    </motion.div>
  );
}

const CHIP_BASE = 'inline-flex items-center gap-1.5 rounded-full border text-[13px] leading-snug';

const CHIP_STYLE = {
  core: 'border-transparent bg-[color:color-mix(in_srgb,var(--accent)_12%,transparent)] text-ink',
  pick: 'border-[color:color-mix(in_srgb,var(--accent)_45%,transparent)] bg-surface-1 text-ink',
  optional: 'border-dashed border-hairline-strong bg-transparent text-ink-subtle',
} as const;

const chipList = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.04, delayChildren: 0.15 } },
};

const chipItem = {
  hidden: { opacity: 0, y: 6, scale: 0.96 },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: EASE } },
};

function Topics({
  topics,
  alignEnd,
  compact = false,
}: {
  topics: RoadmapTopic[];
  alignEnd: boolean;
  compact?: boolean;
}) {
  const picks = topics.filter((t) => t.level === 'pick');
  const rest = topics.filter((t) => t.level !== 'pick');

  return (
    <motion.div
      variants={chipList}
      initial="hidden"
      whileInView="shown"
      viewport={inView}
      className={cn(compact ? 'mt-3' : 'mt-5', 'flex flex-col gap-3')}
    >
      {picks.length > 0 && (
        <div className={cn('flex flex-col gap-2', alignEnd && 'lg:items-end')}>
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
            Pick one
          </span>
          <ul className={cn('flex flex-wrap items-center gap-1.5', alignEnd && 'lg:justify-end')}>
            {picks.map((topic, i) => (
              <motion.li
                key={topic.label}
                variants={chipItem}
                className="flex items-center gap-1.5"
              >
                {i > 0 && <span className="text-[12px] text-ink-tertiary">or</span>}
                <Chip topic={topic} />
              </motion.li>
            ))}
          </ul>
        </div>
      )}
      <ul className={cn('flex flex-wrap gap-1.5', alignEnd && 'lg:justify-end')}>
        {rest.map((topic) => (
          <motion.li key={topic.label} variants={chipItem}>
            <Chip topic={topic} />
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function Chip({ topic }: { topic: RoadmapTopic }) {
  const style = CHIP_STYLE[topic.level ?? 'core'];
  const target = topic.lesson && findLesson(topic.lesson.track, topic.lesson.slug);

  if (!target) return <span className={cn(CHIP_BASE, style, 'px-3 py-1')}>{topic.label}</span>;

  return (
    <a
      href={lessonHref(target.track, target.lesson)}
      title={`Lesson: ${target.lesson.title}`}
      className={cn(
        CHIP_BASE,
        style,
        'group px-3 py-1 transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-[0_2px_8px_rgba(0,0,0,0.08)]',
        FOCUS,
      )}
    >
      {topic.label}
      <span className="text-[color:var(--accent)]">
        <IconArrow direction="right" nudge />
      </span>
    </a>
  );
}

function findLesson(trackId: string, slug: string) {
  const track = TRACKS.find((t) => t.id === trackId);
  const lesson = track?.lessons.find((l) => l.slug === slug);
  return track && lesson ? { track, lesson } : null;
}

function Finish() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={inView}
      transition={{ duration: 0.5, ease: EASE }}
      className="relative mt-14 rounded-2xl border border-hairline-tertiary bg-surface-1 p-6 text-center sm:p-8"
    >
      <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-[color:var(--accent)]">
        Keep going
      </p>
      <h2 className="mt-2 text-[22px] tracking-[-0.02em]">Go deeper with a track</h2>
      <p className="mx-auto mt-2 max-w-[520px] text-body-sm text-ink-subtle">
        The roadmap is the order. The tracks are the depth: lessons, interview questions and
        practice problems.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {TRACKS.map((track) => (
          <a
            key={track.id}
            href={trackHref(track)}
            className={cn(
              'group inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-1 px-4 py-2 text-body-sm font-medium text-ink transition-colors hover:bg-surface-2',
              FOCUS,
            )}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: track.accent }}
              aria-hidden="true"
            />
            {track.name}
          </a>
        ))}
      </div>
    </motion.section>
  );
}
