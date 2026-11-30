import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CELLS,
  DEFAULT_OPTIONS,
  QUAN_VALUE,
  isMatch,
  legalCells,
  move,
  newMatch,
  score,
  winner,
  type Dir,
  type Match,
  type Step,
} from './rules';

const fresh = (quanNon = true) => newMatch(['Lan', 'Minh'], { quanNon });

/** Ván dựng tay: `dan` đủ 12 ô, quan còn hay mất, dân đã ăn. */
function board(
  dan: number[],
  opts: { quan?: [boolean, boolean]; eaten?: [number, number]; quanNon?: boolean } = {},
): Match {
  const m = fresh(opts.quanNon ?? true);
  assert.equal(dan.length, CELLS);
  m.dan = [...dan];
  m.quan = opts.quan ?? [true, true];
  m.eaten = [
    { dan: opts.eaten?.[0] ?? 0, quan: 0 },
    { dan: opts.eaten?.[1] ?? 0, quan: 0 },
  ];
  return m;
}

function play(m: Match, cell: number, dir: Dir) {
  const r = move(m, cell, dir);
  assert.ok(r.ok, r.ok ? '' : r.reason);
  return r;
}

const kinds = (steps: Step[]) => steps.map((s) => s.k);

/** Tổng dân trên bàn và trong tay hai người luôn là 50; quan luôn là 2. */
function conserved(m: Match) {
  const onBoard = m.dan.reduce((a, b) => a + b, 0);
  assert.equal(onBoard + m.eaten[0].dan + m.eaten[1].dan, 50);
  assert.equal(m.quan.filter(Boolean).length + m.eaten[0].quan + m.eaten[1].quan, 2);
}

test('bày bàn: 5 dân mỗi ô, hai quan, A đi trước, bốc được cả năm ô', () => {
  const m = fresh();
  assert.deepEqual(m.dan, [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5]);
  assert.deepEqual(m.quan, [true, true]);
  assert.deepEqual(legalCells(m), [1, 2, 3, 4, 5]);
  assert.deepEqual(m.opts, DEFAULT_OPTIONS);
  conserved(m);
});

test('rải, bốc ô kế để rải tiếp, rồi gặp ô trống thì ăn ô liền sau', () => {
  const r = play(fresh(), 1, 1);
  assert.deepEqual(r.match.dan, [1, 0, 0, 6, 6, 6, 1, 0, 6, 6, 6, 6]);
  assert.equal(r.match.eaten[0].dan, 6);
  assert.deepEqual(kinds(r.steps), [
    'pick',
    ...Array(5).fill('drop'),
    'pick',
    ...Array(5).fill('drop'),
    'capture',
    'turn',
  ]);
  assert.equal(r.match.turn, 1);
  conserved(r.match);
});

test('quan non: ô quan ít hơn 5 dân thì chưa ăn được; tắt luật thì ăn được', () => {
  const on = play(fresh(true), 5, 1);
  assert.deepEqual(on.steps.at(-2), { k: 'stop', cell: 6, why: 'quan-non' });
  assert.equal(on.match.quan[1], true);
  assert.equal(on.match.eaten[0].quan, 0);

  const off = play(fresh(false), 5, 1);
  const cap = off.steps.find((s) => s.k === 'capture');
  assert.deepEqual(cap, { k: 'capture', cell: 6, by: 0, dan: 1, quan: true });
  assert.equal(off.match.quan[1], false);
  assert.equal(score(off.match, 0), 1 + QUAN_VALUE);
  conserved(off.match);
});

test('rải ngược chiều (−1) đi qua quan trái và sang hàng người kia', () => {
  const r = play(fresh(), 1, -1);
  // 0,11,10,9,8 rồi bốc ô 7, rải 6,5,4,3,2; ô 1 trống, ô 0 là quan non nên dừng.
  assert.deepEqual(r.match.dan, [1, 0, 6, 6, 6, 6, 1, 0, 6, 6, 6, 6]);
  assert.deepEqual(r.steps.at(-2), { k: 'stop', cell: 0, why: 'quan-non' });
  conserved(r.match);
});

test('ô kế tiếp là ô quan còn quân thì dừng, không bốc ô quan', () => {
  const m = board([0, 0, 0, 0, 1, 0, 3, 2, 0, 0, 0, 0], { eaten: [0, 0] });
  m.dan[0] = 0;
  const r = play(m, 4, 1);
  assert.deepEqual(r.steps.slice(0, 3), [
    { k: 'pick', cell: 4, n: 1 },
    { k: 'drop', cell: 5 },
    { k: 'stop', cell: 6, why: 'quan' },
  ]);
  assert.equal(r.match.dan[6], 3);
});

test('ăn liên tiếp "một ô trống, một ô có quân", ăn cả quan khi quan đã đủ lớn', () => {
  const m = board([0, 1, 0, 0, 4, 0, 7, 2, 0, 0, 0, 0]);
  const r = play(m, 1, 1);
  const caps = r.steps.filter((s) => s.k === 'capture');
  assert.deepEqual(caps, [
    { k: 'capture', cell: 4, by: 0, dan: 4, quan: false },
    { k: 'capture', cell: 6, by: 0, dan: 7, quan: true },
  ]);
  assert.equal(r.match.eaten[0].dan, 11);
  assert.equal(r.match.eaten[0].quan, 1);
  assert.equal(r.match.over, false);
});

test('hai ô trống liền nhau thì dừng, không ăn gì', () => {
  const m = board([0, 1, 0, 0, 0, 3, 0, 2, 0, 0, 0, 0], { quan: [false, true] });
  m.dan[6] = 0;
  const r = play(m, 1, 1);
  assert.deepEqual(r.steps.at(-2), { k: 'stop', cell: 4, why: 'hai-o-trong' });
  assert.equal(r.match.eaten[0].dan, 0);
});

test('hết dân trên hàng: lấy dân đã ăn rải mỗi ô một viên, thiếu thì vay người kia', () => {
  // A đi 4→5, gặp quan phải: dừng. Hàng B trống, B có 2 dân nên vay A thêm 3.
  const m = board([0, 0, 0, 0, 1, 0, 3, 0, 0, 0, 0, 0], { eaten: [10, 2] });
  const r = play(m, 4, 1);
  assert.deepEqual(r.steps.slice(-2), [
    { k: 'seed', seat: 1, borrowed: 3 },
    { k: 'turn', seat: 1 },
  ]);
  assert.deepEqual(r.match.dan.slice(7), [1, 1, 1, 1, 1]);
  assert.equal(r.match.eaten[1].dan, 0);
  assert.equal(r.match.eaten[0].dan, 7);
  assert.deepEqual(r.match.debt, [0, 3]);
  // Vay thì trả lại khi tính điểm.
  assert.equal(score(r.match, 1), 0 - 3);
  assert.equal(score(r.match, 0), 7 + 3);
});

test('hết dân mà không vay đủ: ván dừng và tính điểm', () => {
  const m = board([0, 0, 0, 0, 1, 0, 3, 0, 0, 0, 0, 0], { eaten: [1, 0] });
  const r = play(m, 4, 1);
  assert.equal(r.match.over, true);
  assert.equal(r.match.end, 'het-dan');
  // Dân còn trên hàng A (ô 5) về A.
  assert.deepEqual(r.steps.at(-1), { k: 'sweep', seat: 0, cell: 5, n: 1 });
  assert.equal(r.match.eaten[0].dan, 2);
});

test('ăn quan cuối cùng thì hết ván, dân còn trên hàng về chủ hàng, tính người thắng', () => {
  const m = board([0, 1, 0, 0, 0, 0, 6, 0, 0, 4, 0, 2], { quan: [false, true] });
  m.eaten[1] = { dan: 20, quan: 1 };
  const r = play(m, 1, 1);
  // Ô 2 nhận dân, ô 3 trống, ăn ô 4? ô 4 trống → dừng. Dựng lại cho chắc: đi ô 1 sang 2, ô 3 trống,
  // ô 4 trống nên không ăn được; đổi sang ván có đường ăn quan.
  assert.equal(r.match.over, false);

  const n = board([0, 0, 0, 0, 1, 0, 6, 0, 0, 4, 0, 2], { quan: [false, true] });
  n.eaten[1] = { dan: 20, quan: 1 };
  n.dan[4] = 0;
  n.dan[3] = 1;
  // A đi ô 3 → rơi ở ô 4, ô 5 trống, ăn quan phải (6 dân). Hết quan: hết ván.
  const e = play(n, 3, 1);
  assert.equal(e.match.over, true);
  assert.equal(e.match.end, 'het-quan');
  assert.equal(e.match.eaten[0].quan, 1);
  // Thu quân: ô 4 của A (1 dân) về A, ô 9 và 11 của B về B.
  const sweeps = e.steps.filter((s) => s.k === 'sweep');
  assert.deepEqual(sweeps, [
    { k: 'sweep', seat: 0, cell: 4, n: 1 },
    { k: 'sweep', seat: 1, cell: 9, n: 4 },
    { k: 'sweep', seat: 1, cell: 11, n: 2 },
  ]);
  assert.equal(score(e.match, 0), 6 + 1 + QUAN_VALUE);
  assert.equal(score(e.match, 1), 20 + 6 + QUAN_VALUE);
  assert.equal(winner(e.match), 1);
});

test('từ chối nước sai: ô của người kia, ô trống, ván đã xong', () => {
  const m = fresh();
  assert.equal(move(m, 7, 1).ok, false);
  m.dan[2] = 0;
  assert.equal(move(m, 2, 1).ok, false);
  m.over = true;
  assert.equal(move(m, 1, 1).ok, false);
  assert.deepEqual(legalCells(m), []);
});

test('đánh ngẫu nhiên nhiều ván: quân luôn đủ 50 dân và 2 quan, nước nào cũng dừng', () => {
  let seed = 7;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  for (let g = 0; g < 200; g++) {
    let m = newMatch(['A', 'B'], { quanNon: g % 2 === 0 }, (g % 2) as 0 | 1);
    for (let t = 0; t < 400 && !m.over; t++) {
      const cells = legalCells(m);
      assert.ok(cells.length > 0, 'tới lượt mà không có ô nào bốc được');
      const cell = cells[Math.floor(rand() * cells.length)]!;
      m = play(m, cell, rand() < 0.5 ? 1 : -1).match;
      conserved(m);
    }
  }
});

test('ván đọc từ máy: nhận ván hợp lệ, bỏ dữ liệu hỏng', () => {
  assert.ok(isMatch(JSON.parse(JSON.stringify(fresh()))));
  assert.equal(isMatch(null), false);
  assert.equal(isMatch({ v: 1, dan: [1, 2] }), false);
});
