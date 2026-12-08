import type { RejectReason } from '../bong-bong-bum/net';
import {
  type Enemy,
  type EnemyKind,
  type Game,
  type GameEvent,
  type ItemKind,
  type Phase,
  type Player,
  type PlayerSetup,
  type ShipId,
  type Shot,
  type ShotKind,
  WEAPON_IDS,
} from './engine';

// Tin nhắn qua mạng của Chicken Shooter. Đường truyền (PeerJS, mã phòng, nối lại) là của chung trong
// bong-bong-bum/net.ts; file này chỉ định nghĩa nội dung và cách nén ảnh chụp trận. Chủ phòng chạy
// trận thật 60 nhịp/giây; khách gửi vị trí ngón tay ~30 lần/giây và nhận ảnh chụp 20 lần/giây, rồi
// tự nội suy vị trí giữa hai ảnh cho mượt. Phi thuyền của chính khách vẽ theo tay ngay, không chờ.

export const PREFIX = 'chickenshooter-v1-';
export const PROTOCOL = 3;
export const ROOM_PATH = '/games/chicken-shooter';
/** Ảnh chụp mỗi bấy nhiêu nhịp (60/3 = 20 lần mỗi giây). */
export const SNAP_EVERY = 3;
/** Khách vẽ trận lùi lại chừng này so với ảnh mới nhất để luôn có hai ảnh mà nội suy. */
export const INTERP_DELAY_MS = 110;

export type LobbySeat = { name: string; ship: ShipId; connected: boolean };
export type Lobby = { seats: LobbySeat[]; chapter: number };

export type ToHost =
  | { t: 'hello'; name: string; ship: ShipId; token: string; protocol: number }
  | { t: 'ship'; ship: ShipId }
  /** `m`: số lần bấm tên lửa từ đầu trận; chủ phòng so với lần trước để phóng đúng một lần. */
  | { t: 'input'; tx: number; ty: number; m: number }
  | { t: 'ping' };

export type ToClient =
  | { t: 'welcome'; seat: number }
  | { t: 'reject'; reason: RejectReason }
  | { t: 'lobby'; lobby: Lobby }
  | { t: 'start'; seed: number; chapter: number; players: PlayerSetup[] }
  | { t: 'snap'; s: Snap; ev: GameEvent[] }
  | { t: 'closed' }
  | { t: 'ping' };

// ---------------------------------------------------------------------------- nén ảnh chụp

const KINDS: EnemyKind[] = ['hen', 'helm', 'brown', 'boss'];
const ITEMS: ItemKind[] = [
  ...WEAPON_IDS.map((w) => `gun-${w}` as const),
  'star',
  'shield',
  'leg',
  'life',
];
const SHOT_KINDS: ShotKind[] = [
  ...WEAPON_IDS.filter((w): w is Exclude<typeof w, 'laze' | 'set'> => w !== 'laze' && w !== 'set'),
  'manh',
];
const PHASES: Phase[] = ['play', 'clear', 'won', 'over'];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Ảnh chụp trận dạng gọn: người chơi giữ nguyên (chỉ hai người), còn gà, đạn, trứng, đồ rơi, tên lửa
 * là các dãy số phẳng (mỗi thực thể vài số), để một ảnh chỉ vài KB.
 */
export type Snap = {
  tick: number;
  chapter: number;
  wave: number;
  phase: number;
  players: Player[];
  /** id, loại, x, y, máu (‰ của máu tối đa), cờ (1: đang bổ nhào, 2: vừa trúng đạn) */
  e: number[];
  /** id, loại đạn, x, y, vx, vy, bán kính */
  s: number[];
  /** Mỗi tia sét: id, chủ, rồi các cặp x, y */
  a: number[][];
  /** id, x, y */
  g: number[];
  /** id, loại đồ, x, y */
  i: number[];
  /** id, x, y */
  m: number[];
};

export function encode(g: Game): Snap {
  const e: number[] = [];
  for (const x of g.enemies)
    e.push(
      x.id,
      KINDS.indexOf(x.kind),
      r1(x.x),
      r1(x.y),
      Math.round((x.hp / x.maxHp) * 1000),
      (x.diving ? 1 : 0) | (x.flashT > 0 ? 2 : 0),
    );
  const s: number[] = [];
  for (const x of g.shots)
    s.push(
      x.id,
      SHOT_KINDS.indexOf(x.kind),
      r1(x.x),
      r1(x.y),
      Math.round(x.vx),
      Math.round(x.vy),
      r1(x.r),
    );
  const eggs: number[] = [];
  for (const x of g.eggs) eggs.push(x.id, r1(x.x), r1(x.y));
  const items: number[] = [];
  for (const x of g.items) items.push(x.id, ITEMS.indexOf(x.kind), r1(x.x), r1(x.y));
  const m: number[] = [];
  for (const x of g.missiles) m.push(x.id, r1(x.x), r1(x.y));
  return {
    tick: g.tick,
    chapter: g.chapter,
    wave: g.wave,
    phase: PHASES.indexOf(g.phase),
    players: g.players.map((p) => ({ ...p, x: r1(p.x), y: r1(p.y), tx: r1(p.tx), ty: r1(p.ty) })),
    e,
    s,
    a: g.arcs.map((x) => [x.id, x.owner, ...x.pts]),
    g: eggs,
    i: items,
    m,
  };
}

/** Dựng lại một trận (đủ để vẽ và hiện thanh thông tin) từ ảnh chụp. */
export function decode(s: Snap): Game {
  const enemies: Enemy[] = [];
  for (let k = 0; k + 5 < s.e.length; k += 6) {
    const kind = KINDS[s.e[k + 1]!] ?? 'hen';
    enemies.push({
      id: s.e[k]!,
      kind,
      hp: s.e[k + 4]!,
      maxHp: 1000,
      x: s.e[k + 2]!,
      y: s.e[k + 3]!,
      slotX: 0,
      slotY: 0,
      idx: 0,
      ready: true,
      diving: (s.e[k + 5]! & 1) === 1,
      fireT: 0,
      flashT: s.e[k + 5]! & 2 ? 0.05 : 0,
    });
  }
  // Khách chỉ cần đủ để vẽ: loại, vị trí, hướng bay, cỡ. Luật đạn (xuyên, nảy, đuổi) chạy ở chủ phòng.
  const shots: Shot[] = [];
  for (let k = 0; k + 6 < s.s.length; k += 7)
    shots.push({
      id: s.s[k]!,
      owner: 0,
      kind: SHOT_KINDS[s.s[k + 1]!] ?? 'vang',
      x: s.s[k + 2]!,
      y: s.s[k + 3]!,
      vx: s.s[k + 4]!,
      vy: s.s[k + 5]!,
      r: s.s[k + 6]!,
      dmg: 0,
      pierce: 0,
      hits: [],
      life: 1,
      bounce: 0,
      wave: 0,
      t: 0,
      level: 1,
    });
  const arcs = (s.a ?? []).map(([id, owner, ...pts]) => ({ id: id!, owner: owner!, pts, t: 0.1 }));
  const eggs = [];
  for (let k = 0; k + 2 < s.g.length; k += 3)
    eggs.push({ id: s.g[k]!, x: s.g[k + 1]!, y: s.g[k + 2]!, vx: 0, vy: 0 });
  const items = [];
  for (let k = 0; k + 3 < s.i.length; k += 4)
    items.push({
      id: s.i[k]!,
      kind: ITEMS[s.i[k + 1]!] ?? 'leg',
      x: s.i[k + 2]!,
      y: s.i[k + 3]!,
      vx: 0,
      vy: 0,
    });
  const missiles = [];
  for (let k = 0; k + 2 < s.m.length; k += 3)
    missiles.push({ id: s.m[k]!, owner: 0, x: s.m[k + 1]!, y: s.m[k + 2]!, t: 1 });
  return {
    v: 1,
    seed: 0,
    rng: 0,
    tick: s.tick,
    chapter: s.chapter,
    wave: s.wave,
    pattern: 'grid',
    waveT: 0,
    diveT: 0,
    phase: PHASES[s.phase] ?? 'play',
    phaseT: 0,
    nextId: 0,
    players: s.players,
    enemies,
    shots,
    arcs,
    eggs,
    items,
    missiles,
  };
}

/**
 * Vị trí ở giữa hai ảnh (`a` từ 0 tới 1). Thực thể nào có ở ảnh sau mà không có ở ảnh trước (mới
 * sinh ra) thì đứng yên ở chỗ của ảnh sau.
 */
export function interpolate(prev: Game, next: Game, a: number): Game {
  const k = Math.min(1, Math.max(0, a));
  const lerpList = <T extends { id: number; x: number; y: number }>(from: T[], to: T[]): T[] => {
    const old = new Map(from.map((x) => [x.id, x]));
    return to.map((x) => {
      const o = old.get(x.id);
      return o ? { ...x, x: o.x + (x.x - o.x) * k, y: o.y + (x.y - o.y) * k } : x;
    });
  };
  return {
    ...next,
    players: next.players.map((p) => {
      const o = prev.players.find((q) => q.seat === p.seat);
      return o && o.alive && p.alive
        ? { ...p, x: o.x + (p.x - o.x) * k, y: o.y + (p.y - o.y) * k }
        : p;
    }),
    enemies: lerpList(prev.enemies, next.enemies),
    shots: lerpList(prev.shots, next.shots),
    eggs: lerpList(prev.eggs, next.eggs),
    items: lerpList(prev.items, next.items),
    missiles: lerpList(prev.missiles, next.missiles),
  };
}

export const sanitizeInput = (m: Extract<ToHost, { t: 'input' }>) => ({
  tx: Number.isFinite(m.tx) ? m.tx : 0,
  ty: Number.isFinite(m.ty) ? m.ty : 0,
  m: Number.isFinite(m.m) ? Math.max(0, Math.floor(m.m)) : 0,
});
