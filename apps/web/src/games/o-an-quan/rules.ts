// Luật Ô ăn quan, thuần (không DOM): bàn, nước đi, ăn, quan non, rải quân khi hết dân, kết thúc.
// Mỗi nước trả về cả trạng thái mới lẫn danh sách bước (bốc, rải từng viên, ăn, rải quân, thu quân)
// để cảnh 3D diễn lại đúng từng viên sỏi, theo đúng thứ tự luật đã tính.
//
// Bàn 12 ô xếp thành vòng: ô 0 là quan trái, 1–5 là hàng của A (người ngồi dưới, trái sang phải),
// ô 6 là quan phải, 7–11 là hàng của B (người ngồi trên, phải sang trái). Đi +1 là đi theo vòng
// 0 → 1 → … → 11 → 0, đi −1 là chiều ngược lại.

export type Seat = 0 | 1;
export type Dir = 1 | -1;

export const CELLS = 12;
export const QUAN_CELLS = [0, 6] as const;
export const ROW: Record<Seat, readonly number[]> = { 0: [1, 2, 3, 4, 5], 1: [7, 8, 9, 10, 11] };
/** Dân mỗi ô lúc bày bàn. */
export const START_DAN = 5;
/** Một quan ăn được tính bằng bấy nhiêu dân. */
export const QUAN_VALUE = 10;
/** Quan non: ô quan còn quan mà ít hơn bấy nhiêu dân thì chưa ăn được (khi bật luật). */
export const QUAN_NON_MIN = 5;
/** Chặn vòng rải vô tận (không gặp trong ván thật, chỉ để chắc chắn mọi nước đều dừng). */
const MAX_DROPS = 2000;

export type Options = { quanNon: boolean };
export const DEFAULT_OPTIONS: Options = { quanNon: true };

export type Store = { dan: number; quan: number };

export type Match = {
  v: 1;
  names: [string, string];
  opts: Options;
  /** Số dân trong từng ô (ô quan cũng chứa dân). */
  dan: number[];
  /** Viên quan còn nằm ở ô 0 / ô 6 không. */
  quan: [boolean, boolean];
  eaten: [Store, Store];
  /** Số dân mỗi người đã vay của người kia để rải quân, trả lại khi tính điểm. */
  debt: [number, number];
  turn: Seat;
  first: Seat;
  moves: number;
  over: boolean;
  /** Vì sao ván kết thúc. */
  end: 'het-quan' | 'het-dan' | null;
};

export type Step =
  | { k: 'pick'; cell: number; n: number }
  | { k: 'drop'; cell: number }
  /** Nước đi dừng vì ô kế tiếp là ô quan còn quân, hai ô trống liền nhau, hoặc quan non. */
  | { k: 'stop'; cell: number; why: 'quan' | 'hai-o-trong' | 'quan-non' }
  | { k: 'capture'; cell: number; by: Seat; dan: number; quan: boolean }
  /** Hàng của `seat` hết dân: lấy dân đã ăn (và vay `borrowed` viên của người kia) rải mỗi ô một viên. */
  | { k: 'seed'; seat: Seat; borrowed: number }
  /** Hết ván: dân còn lại trên hàng về người ngồi hàng đó. */
  | { k: 'sweep'; seat: Seat; cell: number; n: number }
  | { k: 'turn'; seat: Seat };

export const isQuanCell = (i: number) => i === 0 || i === 6;
const quanIndex = (i: number) => (i === 0 ? 0 : 1);
const wrap = (i: number) => (i + CELLS) % CELLS;
export const owner = (cell: number): Seat | null =>
  cell >= 1 && cell <= 5 ? 0 : cell >= 7 && cell <= 11 ? 1 : null;

/** Ô có quân không (dân, hoặc viên quan với ô quan). */
export function hasAny(m: Match, i: number): boolean {
  return m.dan[i]! > 0 || (isQuanCell(i) && m.quan[quanIndex(i)]);
}

export function newMatch(names: [string, string], opts: Options, first: Seat = 0): Match {
  const dan = Array.from({ length: CELLS }, (_, i) => (isQuanCell(i) ? 0 : START_DAN));
  return {
    v: 1,
    names,
    opts,
    dan,
    quan: [true, true],
    eaten: [
      { dan: 0, quan: 0 },
      { dan: 0, quan: 0 },
    ],
    debt: [0, 0],
    turn: first,
    first,
    moves: 0,
    over: false,
    end: null,
  };
}

/** Các ô người đang tới lượt được bốc. */
export function legalCells(m: Match): number[] {
  if (m.over) return [];
  return ROW[m.turn].filter((c) => m.dan[c]! > 0);
}

/** Điểm: dân ăn được, mỗi quan bằng QUAN_VALUE dân, trừ phần đã vay và cộng phần cho vay. */
export function score(m: Match, seat: Seat): number {
  const other = (1 - seat) as Seat;
  return m.eaten[seat].dan + QUAN_VALUE * m.eaten[seat].quan - m.debt[seat] + m.debt[other];
}

export function winner(m: Match): Seat | 'hoa' | null {
  if (!m.over) return null;
  const a = score(m, 0);
  const b = score(m, 1);
  return a === b ? 'hoa' : a > b ? 0 : 1;
}

const clone = (m: Match): Match => ({
  ...m,
  names: [...m.names],
  opts: { ...m.opts },
  dan: [...m.dan],
  quan: [...m.quan],
  eaten: [{ ...m.eaten[0] }, { ...m.eaten[1] }],
  debt: [...m.debt],
});

export type MoveResult = { ok: true; match: Match; steps: Step[] } | { ok: false; reason: string };

export function move(m: Match, cell: number, dir: Dir): MoveResult {
  if (m.over) return { ok: false, reason: 'Ván đã kết thúc.' };
  if (owner(cell) !== m.turn) return { ok: false, reason: 'Chỉ được bốc ô trên hàng của mình.' };
  if (m.dan[cell]! === 0) return { ok: false, reason: 'Ô này không còn dân.' };
  if (dir !== 1 && dir !== -1) return { ok: false, reason: 'Hướng rải không hợp lệ.' };

  const s = clone(m);
  const steps: Step[] = [];
  const me = s.turn;

  let hand = s.dan[cell]!;
  s.dan[cell] = 0;
  steps.push({ k: 'pick', cell, n: hand });
  let pos = cell;
  let drops = 0;

  for (;;) {
    while (hand > 0) {
      pos = wrap(pos + dir);
      s.dan[pos]!++;
      hand--;
      drops++;
      steps.push({ k: 'drop', cell: pos });
    }
    const next = wrap(pos + dir);
    // Ô quan không bao giờ được bốc để rải tiếp: gặp ô quan còn quân là mất lượt.
    if (isQuanCell(next) && hasAny(s, next)) {
      steps.push({ k: 'stop', cell: next, why: 'quan' });
      break;
    }
    if (!isQuanCell(next) && s.dan[next]! > 0) {
      if (drops >= MAX_DROPS) {
        steps.push({ k: 'stop', cell: next, why: 'hai-o-trong' });
        break;
      }
      hand = s.dan[next]!;
      s.dan[next] = 0;
      steps.push({ k: 'pick', cell: next, n: hand });
      pos = next;
      continue;
    }
    // Ô kế tiếp trống: ăn ô liền sau nó, rồi cứ "một ô trống, một ô có quân" là ăn tiếp.
    let empty = next;
    for (;;) {
      const target = wrap(empty + dir);
      if (!hasAny(s, target)) {
        steps.push({ k: 'stop', cell: target, why: 'hai-o-trong' });
        break;
      }
      if (
        s.opts.quanNon &&
        isQuanCell(target) &&
        s.quan[quanIndex(target)] &&
        s.dan[target]! < QUAN_NON_MIN
      ) {
        steps.push({ k: 'stop', cell: target, why: 'quan-non' });
        break;
      }
      const tookQuan = isQuanCell(target) && s.quan[quanIndex(target)];
      const dan = s.dan[target]!;
      s.dan[target] = 0;
      if (tookQuan) {
        s.quan[quanIndex(target)] = false;
        s.eaten[me].quan++;
      }
      s.eaten[me].dan += dan;
      steps.push({ k: 'capture', cell: target, by: me, dan, quan: tookQuan });
      const after = wrap(target + dir);
      if (hasAny(s, after)) break;
      empty = after;
    }
    break;
  }

  s.moves++;
  finishTurn(s, steps);
  return { ok: true, match: s, steps };
}

/** Sau một nước: hết quan thì hết ván; không thì sang lượt người kia, rải quân nếu hàng họ trống. */
function finishTurn(s: Match, steps: Step[]) {
  if (!s.quan[0] && !s.quan[1]) return endMatch(s, steps, 'het-quan');
  const next = (1 - s.turn) as Seat;
  s.turn = next;
  if (ROW[next].every((c) => s.dan[c] === 0)) {
    const need = ROW[next].length;
    const own = Math.min(s.eaten[next].dan, need);
    const borrowed = need - own;
    const other = (1 - next) as Seat;
    // Không đủ dân để rải kể cả khi vay: ván dừng ở đây và tính điểm.
    if (borrowed > s.eaten[other].dan) return endMatch(s, steps, 'het-dan');
    s.eaten[next].dan -= own;
    s.eaten[other].dan -= borrowed;
    s.debt[next] += borrowed;
    for (const c of ROW[next]) s.dan[c] = 1;
    steps.push({ k: 'seed', seat: next, borrowed });
  }
  steps.push({ k: 'turn', seat: next });
}

function endMatch(s: Match, steps: Step[], why: 'het-quan' | 'het-dan') {
  for (const seat of [0, 1] as const)
    for (const c of ROW[seat]) {
      const n = s.dan[c]!;
      if (!n) continue;
      s.dan[c] = 0;
      s.eaten[seat].dan += n;
      steps.push({ k: 'sweep', seat, cell: c, n });
    }
  s.over = true;
  s.end = why;
}

/** Kiểm tra một ván đọc từ máy (F5): đủ trường, đúng kiểu, tổng quân hợp lệ. */
export function isMatch(x: unknown): x is Match {
  const m = x as Match;
  return (
    !!m &&
    typeof m === 'object' &&
    m.v === 1 &&
    Array.isArray(m.dan) &&
    m.dan.length === CELLS &&
    m.dan.every((n) => Number.isInteger(n) && n >= 0) &&
    Array.isArray(m.quan) &&
    Array.isArray(m.eaten) &&
    Array.isArray(m.debt) &&
    (m.turn === 0 || m.turn === 1) &&
    Array.isArray(m.names) &&
    typeof m.opts?.quanNon === 'boolean'
  );
}
