import { AI_TRACK } from './ai';
import { ARCHITECTURE_TRACK } from './architecture';
import { DESIGN_TRACK } from './design';
import { DSA_TRACK } from './dsa';
import { AI_EXERCISES } from './exercises/ai';
import { ARCHITECTURE_EXERCISES } from './exercises/architecture';
import { DESIGN_EXERCISES } from './exercises/design';
import { DSA_EXERCISES } from './exercises/dsa';
import type { Block, Exercise, Lesson, Track } from './types';

export type {
  Block,
  Diagram,
  DiagramNode,
  Exercise,
  ExerciseTest,
  InterviewQuestion,
  Lesson,
  Resource,
  Track,
} from './types';

// Order shown in the sidebar. A fixed-length tuple so TRACKS[0] is never undefined.
export const TRACKS: readonly [Track, Track, Track, Track] = [
  AI_TRACK,
  DESIGN_TRACK,
  ARCHITECTURE_TRACK,
  DSA_TRACK,
];

// Exercises live in their own files, keyed by lesson slug, so the lesson files stay readable.
const EXERCISES: Record<Track['id'], Record<string, Exercise>> = {
  ai: AI_EXERCISES,
  design: DESIGN_EXERCISES,
  architecture: ARCHITECTURE_EXERCISES,
  dsa: DSA_EXERCISES,
};

export function exerciseFor(track: Track, lesson: Lesson): Exercise | undefined {
  return EXERCISES[track.id][lesson.slug];
}

// A moderate pace for technical English. Computed from the real content so the number never drifts
// from a hand-written estimate.
const WORDS_PER_MINUTE = 220;

function blockText(block: Block): string {
  switch (block.kind) {
    case 'p':
    case 'h':
    case 'note':
      return block.text;
    case 'example':
      return `${block.title} ${block.text}`;
    case 'diagram':
      return '';
    case 'list':
      return block.items.join(' ');
    case 'code':
      return block.code;
    case 'table':
      return [...block.head, ...block.rows.flat()].join(' ');
  }
}

export function readingMinutes(lesson: Lesson): number {
  const text = [lesson.summary, ...lesson.blocks.map(blockText), ...lesson.takeaways].join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
