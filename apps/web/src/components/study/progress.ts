import { useMemo, useSyncExternalStore } from 'react';
import type { Lesson, Track } from './lessons';

// Practice progress lives in localStorage, like the unlock flag: the code you were writing for each
// exercise, and which exercises you have solved. Every access is wrapped because storage can be
// unavailable (private mode, blocked cookies), and losing progress is better than crashing.

const SOLVED_KEY = 'study:solved';
// localStorage's own 'storage' event only fires in other tabs, so this tab announces its writes.
const SOLVED_EVENT = 'study:solved-change';

export function exerciseKey(track: Track, lesson: Lesson) {
  return `${track.id}/${lesson.slug}`;
}

function codeKey(key: string) {
  return `study:code:${key}`;
}

export function loadCode(key: string): string | null {
  try {
    return window.localStorage.getItem(codeKey(key));
  } catch {
    return null;
  }
}

export function saveCode(key: string, code: string) {
  try {
    window.localStorage.setItem(codeKey(key), code);
  } catch {
    // Storage full or blocked: the code still lives in the editor for this visit.
  }
}

export function clearCode(key: string) {
  try {
    window.localStorage.removeItem(codeKey(key));
  } catch {
    // Nothing saved to clear.
  }
}

function readSolvedRaw(): string {
  try {
    return window.localStorage.getItem(SOLVED_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function parseSolved(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(SOLVED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(SOLVED_EVENT, onChange);
  };
}

/** The keys (see exerciseKey) of every solved exercise. */
export function useSolved(): ReadonlySet<string> {
  // The snapshot is the raw string, not the parsed set: a string compares equal across reads, a
  // fresh Set never would, and React would re-render forever.
  const raw = useSyncExternalStore(subscribe, readSolvedRaw, () => '[]');
  return useMemo(() => new Set(parseSolved(raw)), [raw]);
}

export function markSolved(key: string) {
  const solved = parseSolved(readSolvedRaw());
  if (solved.includes(key)) return;
  try {
    window.localStorage.setItem(SOLVED_KEY, JSON.stringify([...solved, key]));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(SOLVED_EVENT));
}
