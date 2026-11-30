import { DEFAULT_OPTIONS, isMatch, type Match, type Options } from './rules';

// Lưu trên máy của Ô Ăn Quan (localStorage): tên hai người, tuỳ chọn luật, và ván đang chơi để F5
// hay đóng trình duyệt rồi mở lại vẫn chơi tiếp đúng chỗ.

const NAMES = 'oaq.names';
const OPTIONS = 'oaq.options';
const MATCH = 'oaq.match';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Không lưu được (chế độ riêng tư, bộ nhớ đầy): vẫn chơi được, chỉ là F5 sẽ mất ván.
  }
}

export function loadNames(): [string, string] {
  const n = read<unknown>(NAMES, null);
  return Array.isArray(n) && typeof n[0] === 'string' && typeof n[1] === 'string'
    ? [n[0], n[1]]
    : ['', ''];
}
export const saveNames = (n: [string, string]) => write(NAMES, n);

export function loadOptions(): Options {
  const o = read<Partial<Options> | null>(OPTIONS, null);
  return { quanNon: typeof o?.quanNon === 'boolean' ? o.quanNon : DEFAULT_OPTIONS.quanNon };
}
export const saveOptions = (o: Options) => write(OPTIONS, o);

export function loadMatch(): Match | null {
  const m = read<unknown>(MATCH, null);
  return isMatch(m) ? m : null;
}
export const saveMatch = (m: Match | null) => write(MATCH, m);
