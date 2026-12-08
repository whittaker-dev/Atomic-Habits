import assert from 'node:assert/strict';
import { test } from 'node:test';
import { H, W, WEAPON_IDS, newGame, step, type Game, type Input } from './engine';
import { decode, encode, interpolate } from './net';

function played(seconds: number): Game {
  const g = newGame({
    seed: 7,
    players: [
      { seat: 0, name: 'Lan', ship: 'vang' },
      { seat: 1, name: 'Minh', ship: 'xanh' },
    ],
  });
  for (let i = 0; i < seconds * 60; i++) {
    const inp: Input[] = g.players.map((p, k) => ({
      tx: W / 2 + Math.sin(i / 30 + k) * 120,
      ty: H - 80,
      missile: false,
    }));
    for (const p of g.players) p.invulnT = 1;
    step(g, inp);
  }
  return g;
}

test('nén rồi dựng lại: đủ thực thể, vị trí sai không quá 0,05 px, người chơi giữ nguyên chỉ số', () => {
  const g = played(8);
  assert.ok(g.enemies.length > 0 && g.shots.length > 0);
  const back = decode(JSON.parse(JSON.stringify(encode(g))));
  assert.equal(back.enemies.length, g.enemies.length);
  assert.equal(back.shots.length, g.shots.length);
  assert.equal(back.eggs.length, g.eggs.length);
  assert.equal(back.items.length, g.items.length);
  g.enemies.forEach((e, i) => {
    assert.equal(back.enemies[i]!.id, e.id);
    assert.equal(back.enemies[i]!.kind, e.kind);
    assert.ok(Math.abs(back.enemies[i]!.x - e.x) <= 0.05);
  });
  assert.deepEqual(
    back.players.map((p) => [p.score, p.lives, p.weapon, p.level, p.missiles, p.legs]),
    g.players.map((p) => [p.score, p.lives, p.weapon, p.level, p.missiles, p.legs]),
  );
  assert.equal(back.chapter, g.chapter);
  assert.equal(back.wave, g.wave);
});

test('tia sét đi qua mạng nguyên vẹn để khách vẽ được', () => {
  const g = played(2);
  g.arcs = [{ id: 9, owner: 1, pts: [180, 470, 200, 300, 260, 280], t: 0.12 }];
  const back = decode(JSON.parse(JSON.stringify(encode(g))));
  assert.equal(back.arcs.length, 1);
  assert.deepEqual([back.arcs[0]!.owner, back.arcs[0]!.pts], [1, [180, 470, 200, 300, 260, 280]]);
});

test('đạn của mọi súng đi qua mạng giữ đúng loại và cỡ', () => {
  const g = played(2);
  for (const w of WEAPON_IDS) {
    if (w === 'laze' || w === 'set') continue;
    g.players[0]!.weapon = w;
    g.players[0]!.cooldown = 0;
    step(
      g,
      g.players.map((p) => ({ tx: p.x, ty: p.y, missile: false })),
    );
  }
  const back = decode(JSON.parse(JSON.stringify(encode(g))));
  assert.deepEqual(
    back.shots.map((x) => [x.id, x.kind, x.r]),
    g.shots.map((x) => [x.id, x.kind, Math.round(x.r * 10) / 10]),
  );
  assert.ok(new Set(back.shots.map((x) => x.kind)).size >= 10);
});

test('ảnh chụp vẫn gọn khi cả hai cùng xả súng nhiều đạn nhất ở cấp tối đa', () => {
  const g = played(2);
  for (const p of g.players) {
    p.weapon = p.seat ? 'keo' : 'may';
    p.level = 10;
  }
  for (let i = 0; i < 120; i++) {
    for (const p of g.players) p.invulnT = 1;
    step(
      g,
      g.players.map((p) => ({ tx: p.x, ty: p.y, missile: false })),
    );
  }
  const bytes = JSON.stringify(encode(g)).length;
  assert.ok(bytes < 12000, `ảnh chụp ${bytes} byte`);
});

test('ảnh chụp đủ gọn để gửi 20 lần mỗi giây', () => {
  const g = played(20);
  const bytes = JSON.stringify(encode(g)).length;
  assert.ok(bytes < 9000, `ảnh chụp ${bytes} byte`);
});

test('nội suy: ở giữa hai ảnh thì nằm giữa hai vị trí; thực thể mới đứng ở chỗ mới', () => {
  const a = played(5);
  const s1 = decode(encode(a));
  for (let i = 0; i < 3; i++)
    step(
      a,
      a.players.map((p) => ({ tx: p.x, ty: p.y, missile: false })),
    );
  const s2 = decode(encode(a));
  const mid = interpolate(s1, s2, 0.5);
  const e2 = s2.enemies[0]!;
  const e1 = s1.enemies.find((e) => e.id === e2.id);
  if (e1) assert.ok(Math.abs(mid.enemies[0]!.x - (e1.x + e2.x) / 2) < 0.01);
  const fresh = s2.shots.find((s) => !s1.shots.some((o) => o.id === s.id));
  if (fresh) {
    const m = mid.shots.find((s) => s.id === fresh.id)!;
    assert.deepEqual([m.x, m.y], [fresh.x, fresh.y]);
  }
});
