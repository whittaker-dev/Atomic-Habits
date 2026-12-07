import { useCallback, useMemo, useSyncExternalStore } from 'react';

// Reader preferences for /study (theme, logo, text size), kept in localStorage like the unlock flag
// and practice progress. Every component that needs one calls useSettings(); they all read the same
// stored value, so a change in the settings dialog shows everywhere at once.

export type ThemeChoice = 'light' | 'dark' | 'system';
export type LogoId = 'notebook' | 'spark' | 'graph' | 'prompt';
export type FontSize = 'small' | 'default' | 'large' | 'larger';

export type StudySettings = { theme: ThemeChoice; logo: LogoId; fontSize: FontSize };

const DEFAULTS: StudySettings = { theme: 'light', logo: 'notebook', fontSize: 'default' };

export const FONT_SCALE: Record<FontSize, number> = {
  small: 0.9,
  default: 1,
  large: 1.125,
  larger: 1.25,
};

const THEMES: ThemeChoice[] = ['light', 'dark', 'system'];
const LOGOS: LogoId[] = ['notebook', 'spark', 'graph', 'prompt'];
const SIZES = Object.keys(FONT_SCALE) as FontSize[];

const KEY = 'study:settings';
// localStorage's 'storage' event only fires in other tabs, so this tab announces its own writes.
const EVENT = 'study:settings-change';

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? '{}';
  } catch {
    return '{}';
  }
}

// Anything unknown (an old value, a hand-edited key) falls back to the default for that field.
function parse(raw: string): StudySettings {
  let value: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') value = parsed as Record<string, unknown>;
  } catch {
    // Corrupt JSON: use the defaults.
  }
  const pick = <T extends string>(field: unknown, allowed: T[], fallback: T): T =>
    allowed.includes(field as T) ? (field as T) : fallback;
  return {
    theme: pick(value.theme, THEMES, DEFAULTS.theme),
    logo: pick(value.logo, LOGOS, DEFAULTS.logo),
    fontSize: pick(value.fontSize, SIZES, DEFAULTS.fontSize),
  };
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSettings(): [StudySettings, (change: Partial<StudySettings>) => void] {
  // The snapshot is the raw string so React can compare it by value; parsing happens once per change.
  const raw = useSyncExternalStore(subscribe, readRaw, () => '{}');
  const settings = useMemo(() => parse(raw), [raw]);

  const update = useCallback((change: Partial<StudySettings>) => {
    const next = { ...parse(readRaw()), ...change };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return;
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return [settings, update];
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribeToSystemTheme(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** The theme actually shown: 'system' follows the OS and updates when the OS switches. */
export function useResolvedTheme(): 'light' | 'dark' {
  const [{ theme }] = useSettings();
  const systemDark = useSyncExternalStore(
    subscribeToSystemTheme,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
  if (theme === 'system') return systemDark ? 'dark' : 'light';
  return theme;
}
