import { cn } from '@/lib/utils';
import type { Lesson, Track } from './lessons';
import type { Roadmap } from './roadmaps';

// Locations live in the hash (#roadmap/frontend, #ai, #ai/lesson-slug, #ai/lesson-slug/practice) so the whole page stays one /study route behind
// the password gate, while reload and Back still return to the lesson you were reading.
export function roadmapHref(roadmap: Roadmap) {
  return `#roadmap/${roadmap.id}`;
}

export function trackHref(track: Track) {
  return `#${track.id}`;
}

export function lessonHref(track: Track, lesson: Lesson) {
  return `#${track.id}/${lesson.slug}`;
}

export function practiceHref(track: Track, lesson: Lesson) {
  return `#${track.id}/${lesson.slug}/practice`;
}

export const FOCUS =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent,var(--color-primary))]';

export function IconLock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4.5"
        y="10.5"
        width="15"
        height="10"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconArrow({
  direction,
  nudge = false,
}: {
  direction: 'left' | 'right';
  /** Nhích về hướng mũi tên khi rê chuột vào thẻ cha có class group. */
  nudge?: boolean;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn(
        'shrink-0 transition-transform duration-200 motion-reduce:transition-none',
        direction === 'left' && 'rotate-180',
        nudge &&
          (direction === 'right' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'),
      )}
    >
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconExternal() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 shrink-0 text-ink-tertiary group-hover:text-[color:var(--accent)]"
    >
      <path
        d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
