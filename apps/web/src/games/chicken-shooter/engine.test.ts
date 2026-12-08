import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHAPTERS,
  LEGS_PER_MISSILE,
  H,
  INVULN_S,
  MAX_LEVEL,
  RESPAWN_S,
  SHIPS,
  START_LIVES,
  TICK,
  isNoel,
  tier,
  W,
  WAVES,
  isGame,
  newGame,
  beam,
  bolt,
  pickup,
  retire,
  step,
  volley,
  waveSpec,
  WEAPON_IDS,
  type Enemy,
  type Game,
  type GameEvent,
  type Input,
  type Weapon,
} from './engine';

const solo = (seed = 1) => newGame({ seed, players: [{ seat: 0, name: 'Lan', ship: 'vang' }] });
const stay = (g: Game): Input[] => g.players.map((p) => ({ tx: p.x, ty: p.y, missile: false }));
function run(g: Game, seconds: number, inputs: (g: Game) => (Input | undefined)[] = stay) {
  const all: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / TICK); i++) all.push(...step(g, inputs(g)));
  return all;
}
const hen = (g: Game, x: number, y: number, hp = 1): Enemy => ({
  id: g.nextId++,
  kind: 'hen',
  hp,
  maxHp: hp,
  x,
  y,
  slotX: x,
  slotY: y,
  idx: 0,
  ready: true,
  diving: false,
  fireT: 999,
  flashT: 0,
});

test('ván mới: một người ở giữa đáy sân, 3 mạng, tia vàng cấp 1, có sẵn 1 tên lửa', () => {
  const g = solo();
  const p = g.players[0]!;
  assert.equal(p.x, W / 2);
  assert.equal(p.lives, START_LIVES);
  assert.equal(p.weapon, 'vang');
  assert.equal(p.level, 1);
  assert.equal(p.missiles, 1);
  assert.equal(p.hp, SHIPS.vang.armor);
  assert.equal(g.chapter, 1);
  assert.ok(isGame(JSON.parse(JSON.stringify(g))));
});

test('đợt: đợt 10 là trùm, các đợt khác xoay vòng kiểu bay, không quá 24 con', () => {
  for (let c = 1; c <= CHAPTERS; c++)
    for (let w = 1; w <= WAVES; w++) {
      const s = waveSpec(c, w);
      if (w === WAVES) assert.deepEqual([s.boss, s.kinds], [true, ['boss']]);
      else {
        assert.equal(s.boss, false);
        assert.ok(s.count >= 12 && s.count <= 24);
      }
    }
  assert.notEqual(waveSpec(1, 1).pattern, waveSpec(1, 2).pattern);
  assert.deepEqual(waveSpec(1, 1).kinds, ['hen']);
  assert.ok(waveSpec(3, 1).kinds.includes('helm'));
});

test('súng: Tia vàng cấp nào cũng thêm tia hoặc mạnh hơn; laze và sét to dần theo cấp', () => {
  assert.equal(volley(1).length, 1);
  assert.equal(volley(MAX_LEVEL).length, 7);
  for (let l = 2; l <= MAX_LEVEL; l++) {
    assert.ok(volley(l).length >= volley(l - 1).length);
    assert.ok(volley(l)[0]!.dmg > volley(l - 1)[0]!.dmg);
  }
  assert.ok(beam(MAX_LEVEL).half > beam(1).half * 3);
  assert.ok(beam(MAX_LEVEL).dps > beam(1).dps * 2);
  assert.equal(bolt(1).chain, 1);
  assert.equal(bolt(MAX_LEVEL).chain, 4);
});

test('laze đốt mọi con gà trong cột, sét nhảy sang con bên cạnh', () => {
  const g = solo();
  const p = g.players[0]!;
  p.invulnT = 99;
  p.weapon = 'laze';
  g.wave = WAVES;
  g.enemies = [hen(g, p.x, 200, 50), hen(g, p.x, 120, 50), hen(g, p.x + 120, 200, 50)];
  run(g, 1);
  const [a, b, side] = g.enemies;
  assert.ok(a!.hp < 50 && b!.hp < 50);
  assert.equal(side!.hp, 50);

  const z = solo();
  const q = z.players[0]!;
  q.invulnT = 99;
  q.weapon = 'set';
  q.level = 6;
  z.wave = WAVES;
  z.enemies = [hen(z, q.x, 300, 50), hen(z, q.x + 60, 280, 50), hen(z, q.x - 40, 300, 50)];
  run(z, TICK);
  assert.equal(z.arcs.length, 1);
  assert.equal(z.arcs[0]!.pts.length, 2 + 3 * 2);
  assert.ok(z.enemies.every((e) => e.hp < 50));
});

/** Máu một bầy gà bền (không chết) mất đi sau `seconds` giây đứng yên bắn với súng `w` cấp `level`. */
function dealt(w: Weapon, level: number, place: (g: Game, x: number) => Enemy[], seconds = 2) {
  const g = solo(3);
  const p = g.players[0]!;
  p.invulnT = 99;
  p.weapon = w;
  p.level = level;
  g.wave = WAVES;
  g.enemies = place(g, p.x);
  const hp = g.enemies.map((e) => e.hp);
  run(g, seconds);
  return g.enemies.map((e, i) => hp[i]! - e.hp);
}
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Bức tường 3 hàng × 5 con ngay trước mặt. */
const wall = (g: Game, x: number) =>
  Array.from({ length: 15 }, (_, i) =>
    hen(g, x + ((i % 5) - 2) * 40, 140 + Math.floor(i / 5) * 45, 1e6),
  );

test('13 súng: súng nào cũng mạnh lên rõ theo cấp, và không lệch Tia vàng quá xa', () => {
  assert.equal(WEAPON_IDS.length, 13);
  const base = { 1: sum(dealt('vang', 1, wall)), 10: sum(dealt('vang', MAX_LEVEL, wall)) };
  for (const w of WEAPON_IDS) {
    const low = sum(dealt(w, 1, wall));
    const high = sum(dealt(w, MAX_LEVEL, wall));
    assert.ok(high > low * 3, `${w}: cấp 10 ${high} không hơn hẳn cấp 1 ${low}`);
    for (const [lv, v] of [
      [1, low],
      [10, high],
    ] as const)
      assert.ok(
        v > base[lv] * 0.5 && v < base[lv] * 3,
        `${w} cấp ${lv}: ${v} so với Tia vàng ${base[lv]}`,
      );
  }
});

test('đạn từng súng: ray xuyên cả cột, plasma nổ lan, đom đóm tự đuổi, đạn nảy và Siêu cầu đánh cả con không ở trước mặt', () => {
  const column = (g: Game, x: number) => [
    hen(g, x, 120, 1e6),
    hen(g, x, 180, 1e6),
    hen(g, x, 240, 1e6),
  ];
  assert.ok(dealt('ray', 1, column, 1).every((d) => d > 0));
  assert.ok(
    dealt('vang', 1, column, 1)
      .slice(0, 2)
      .every((d) => d === 0),
    'Tia vàng không xuyên',
  );

  // Con ở trước mặt chắn đạn; con bên cạnh chỉ trúng nếu đạn biết nổ lan, nảy, đuổi hay vỡ mảnh.
  const pair = (g: Game, x: number) => [hen(g, x, 200, 1e6), hen(g, x + 45, 180, 1e6)];
  for (const w of ['plasma', 'xoay', 'sieu'] as const)
    assert.ok(dealt(w, 1, pair, 1.5)[1]! > 0, `${w} không đánh tới con bên cạnh`);
  assert.equal(dealt('phao', 1, pair, 1.5)[1], 0);

  const aside = (g: Game, x: number) => [hen(g, x + 130, 260, 1e6)];
  assert.ok(dealt('dom', 1, aside, 1.5)[0]! > 0, 'đom đóm không lượn về con lệch hẳn sang bên');
  assert.equal(dealt('may', 1, aside, 1.5)[0], 0);
});

test('nhặt đồ: cùng màu súng thì lên cấp, khác màu thì đổi súng giữ cấp, sao lên cấp tới tối đa', () => {
  const g = solo();
  const p = g.players[0]!;
  const ev: GameEvent[] = [];
  pickup(g, p, 'gun-vang', ev);
  assert.deepEqual([p.weapon, p.level], ['vang', 2]);
  pickup(g, p, 'gun-laze', ev);
  assert.deepEqual([p.weapon, p.level], ['laze', 2]);
  for (let i = 0; i < 20; i++) pickup(g, p, 'star', ev);
  assert.equal(p.level, MAX_LEVEL);
  pickup(g, p, 'shield', ev);
  assert.ok(p.shieldT > 0);
  pickup(g, p, 'life', ev);
  assert.equal(p.lives, START_LIVES + 1);
});

test('đùi gà: đủ 50 cái thì có thêm một tên lửa', () => {
  const g = solo();
  const p = g.players[0]!;
  const ev: GameEvent[] = [];
  for (let i = 0; i < LEGS_PER_MISSILE - 1; i++) pickup(g, p, 'leg', ev);
  assert.deepEqual([p.legs, p.missiles], [LEGS_PER_MISSILE - 1, 1]);
  pickup(g, p, 'leg', ev);
  assert.deepEqual([p.legs, p.missiles], [0, 2]);
  assert.ok(ev.some((e) => e.k === 'newMissile'));
});

test('phi thuyền tự bắn và hạ gà ngay phía trên, được điểm', () => {
  const g = solo();
  step(g, stay(g)); // mở đợt 1
  g.enemies = [hen(g, W / 2, H - 260)];
  const ev = run(g, 1.2);
  const kill = ev.find((e) => e.k === 'kill');
  assert.ok(kill, 'không hạ được gà');
  assert.equal(g.players[0]!.score >= 100, true);
});

test('trúng trứng: mất giáp rồi mất mạng, súng tụt 2 cấp, hồi sinh có thời gian bất tử', () => {
  const g = solo();
  const p = g.players[0]!;
  p.level = 5;
  p.invulnT = 0;
  step(g, stay(g));
  g.enemies = [hen(g, 20, 100)];
  g.eggs.push({ id: g.nextId++, x: p.x, y: p.y - 4, vx: 0, vy: 0 });
  const ev = step(g, stay(g));
  assert.ok(ev.some((e) => e.k === 'die'));
  assert.deepEqual([p.alive, p.lives, p.level], [false, START_LIVES - 1, 3]);
  run(g, RESPAWN_S + 0.05);
  assert.equal(p.alive, true);
  assert.ok(p.invulnT > INVULN_S - 0.2);
});

test('khiên: trứng rơi trúng cũng không sao', () => {
  const g = solo();
  const p = g.players[0]!;
  p.invulnT = 0;
  p.shieldT = 3;
  step(g, stay(g));
  g.enemies = [hen(g, 20, 100)];
  g.eggs.push({ id: g.nextId++, x: p.x, y: p.y, vx: 0, vy: 0 });
  step(g, stay(g));
  assert.equal(p.lives, START_LIVES);
  assert.equal(p.alive, true);
});

test('tên lửa: nổ sau một nhịp ngắn, hạ hết gà thường, trùm mất 15% máu', () => {
  const g = solo();
  step(g, stay(g));
  g.enemies = [hen(g, 60, 150, 5), hen(g, 300, 200, 5)];
  const boss: Enemy = { ...hen(g, 180, 150, 1000), kind: 'boss', maxHp: 1000 };
  g.enemies.push(boss);
  const fire = (gg: Game): Input[] =>
    gg.players.map((p) => ({ tx: p.x, ty: p.y, missile: gg.tick === 2 }));
  const ev = run(g, 0.7, fire);
  assert.ok(ev.some((e) => e.k === 'launch'));
  assert.ok(ev.some((e) => e.k === 'blast'));
  assert.equal(g.players[0]!.missiles, 0);
  assert.deepEqual(
    g.enemies.map((e) => e.kind),
    ['boss'],
  );
  assert.ok(boss.hp <= 850);
});

test('qua chương: hạ trùm đợt 10 thì nghỉ một lúc rồi sang chương sau từ đợt 1', () => {
  const g = solo();
  g.wave = WAVES;
  g.enemies = [];
  let ev = step(g, stay(g));
  assert.ok(ev.some((e) => e.k === 'clear'));
  assert.equal(g.phase, 'clear');
  ev = run(g, 4);
  assert.equal(g.chapter, 2);
  assert.ok(ev.some((e) => e.k === 'wave' && e.chapter === 2 && e.wave === 1));
});

test('chương cuối: hạ trùm là thắng cả chiến dịch', () => {
  const g = newGame({
    seed: 3,
    players: [{ seat: 0, name: 'A', ship: 'xanh' }],
    chapter: CHAPTERS,
  });
  g.wave = WAVES;
  const ev = step(g, stay(g));
  assert.ok(ev.some((e) => e.k === 'won'));
  assert.equal(g.phase, 'won');
});

test('hết mạng cả đội thì hết ván', () => {
  const g = newGame({
    seed: 4,
    players: [
      { seat: 0, name: 'A', ship: 'vang' },
      { seat: 1, name: 'B', ship: 'do' },
    ],
  });
  step(g, stay(g));
  for (const p of g.players) {
    p.lives = 0;
    p.alive = false;
  }
  const ev = step(g, stay(g));
  assert.ok(ev.some((e) => e.k === 'over'));
});

test('cùng hạt giống, cùng thao tác thì ra đúng một trận (để chơi qua mạng và lưu ván)', () => {
  const wiggle = (g: Game): Input[] =>
    g.players.map((p, i) => ({
      tx: W / 2 + Math.sin(g.tick / 40 + i) * 140,
      ty: H - 80,
      missile: g.tick % 900 === 300,
    }));
  const a = newGame({
    seed: 42,
    players: [
      { seat: 0, name: 'A', ship: 'vang' },
      { seat: 1, name: 'B', ship: 'tim' },
    ],
  });
  const b = newGame({
    seed: 42,
    players: [
      { seat: 0, name: 'A', ship: 'vang' },
      { seat: 1, name: 'B', ship: 'tim' },
    ],
  });
  run(a, 40, wiggle);
  run(b, 40, wiggle);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('chạy dài: không số lạ, số thực thể có giới hạn, chơi qua được vài đợt', () => {
  const g = solo(9);
  // Người chơi bất tử để trận đi xa: kiểm tra luật vận hành chứ không phải độ khó.
  const ev = run(g, 120, (gg) => {
    gg.players[0]!.invulnT = 1;
    gg.players[0]!.level = 8;
    return [{ tx: W / 2 + Math.sin(gg.tick / 50) * 150, ty: H - 80, missile: false }];
  });
  assert.ok(g.wave >= 4 || g.chapter > 1, `chỉ tới đợt ${g.wave}`);
  for (const e of [...g.enemies, ...g.shots, ...g.eggs, ...g.items])
    assert.ok(Number.isFinite(e.x) && Number.isFinite(e.y));
  assert.ok(g.eggs.length <= 48);
  assert.ok(ev.filter((e) => e.k === 'kill').length > 30);
});

test('20 chương: Noel ở chương 5, 10, 15, 20; độ khó tăng đều mà chương 20 vẫn trong tầm', () => {
  assert.equal(CHAPTERS, 20);
  assert.deepEqual(
    Array.from({ length: CHAPTERS }, (_, i) => i + 1).filter(isNoel),
    [5, 10, 15, 20],
  );
  for (let c = 2; c <= CHAPTERS; c++) assert.ok(tier(c) > tier(c - 1));
  // Năm chương đầu giữ nguyên nhịp của bản 5 chương; chương 20 gà trâu gấp ~5, trùm gấp ~6,5.
  assert.equal(tier(5), 4);
  assert.ok(1 + tier(20) * 0.45 < 6);
  assert.ok(1 + tier(20) * 0.6 < 7);
});

test('khách rời giữa trận: phi thuyền rút khỏi màn, không hồi sinh, trận của chủ phòng vẫn chạy', () => {
  const g = newGame({
    seed: 3,
    players: [
      { seat: 0, name: 'Lan', ship: 'vang' },
      { seat: 1, name: 'Minh', ship: 'xanh' },
    ],
  });
  run(g, 1);
  retire(g, 1);
  const ev = run(g, RESPAWN_S * 3);
  const minh = g.players[1]!;
  assert.equal(minh.alive, false);
  assert.equal(minh.lives, 0);
  assert.equal(g.phase, 'play');
  assert.ok(!ev.some((e) => e.k === 'over'));
});
