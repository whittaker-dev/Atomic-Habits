import { AI_TRACK } from './ai';
import { ARCHITECTURE_TRACK } from './architecture';
import { DESIGN_TRACK } from './design';
import type { Block, Lesson, Track } from './types';

export type {
  Block,
  Diagram,
  DiagramNode,
  InterviewQuestion,
  Lesson,
  Resource,
  Track,
} from './types';

// Order shown in the sidebar. A fixed-length tuple so TRACKS[0] is never undefined.
export const TRACKS: readonly [Track, Track, Track] = [AI_TRACK, DESIGN_TRACK, ARCHITECTURE_TRACK];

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
