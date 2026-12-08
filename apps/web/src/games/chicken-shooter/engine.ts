// Luật của Chicken Shooter, thuần (không DOM, không thời gian thật): sân chơi, các đợt gà, trùm,
// súng, vật phẩm, va chạm, điểm, mạng. Mỗi lần `step` tiến đúng một nhịp 1/60 giây và trả về các
// sự kiện (trúng đạn, hạ gà, nhặt đồ…) để phần vẽ và âm thanh tự diễn. Chạy được giống hệt nhau ở
// mọi máy vì chỉ dùng số ngẫu nhiên có hạt giống lưu trong trận: chơi qua mạng thì chủ phòng chạy
// trận này và gửi ảnh chụp cho khách.

export const W = 360;
export const H = 640;
export const TICK = 1 / 60;
export const CHAPTERS = 20;
export const WAVES = 10;
/** Cứ chương này lại một đêm Noel: tuyết rơi, gà đội mũ ông già Noel, trùm Gà Trống Noel. */
export const NOEL_EVERY = 5;
export const isNoel = (chapter: number) => chapter % NOEL_EVERY === 0;

/**
 * Độ khó theo chương. Năm chương đầu tăng một bậc mỗi chương như bản 5 chương cũ; từ chương 6 chỉ
 * tăng 0,35 bậc để chương 20 vẫn qua được (đừng "sửa" thành chapter − 1: chương 20 khi đó gà trâu
 * gấp 9 lần và trứng dày gấp 5).
 */
export const tier = (chapter: number) => (chapter <= 5 ? chapter - 1 : 4 + (chapter - 5) * 0.35);
export const MAX_LEVEL = 10;
/**
 * Khoảng phi thuyền được bay theo chiều dọc. Đáy chừa ~128 để thân phi thuyền (vẽ cao ~110) không
 * chui xuống dưới hàng nút súng và tên lửa ở cuối màn hình.
 */
export const SHIP_MIN_Y = H * 0.42;
/** Hai bên chừa nửa bề ngang thân phi thuyền (vẽ rộng ~90), để phi thuyền không bị cắt mất nửa ở mép màn. */
export const SHIP_MIN_X = 36;
export const SHIP_MAX_X = W - 36;
export const SHIP_MAX_Y = H - 128;
export const SPAWN_Y = H - 140;
export const CORN_PER_MISSILE = 50;
export const START_LIVES = 3;
export const RESPAWN_S = 1.4;
export const INVULN_S = 2.6;
export const SHIELD_S = 7;
const MISSILE_DELAY_S = 0.55;
const MISSILE_DAMAGE = 30;
const MAX_EGGS = 48;
const CLEAR_S = 3.2;

// ---------------------------------------------------------------------------- phi thuyền và súng

export type ShipId = 'vang' | 'xanh' | 'do' | 'tim';
export type Ship = {
  id: ShipId;
  name: string;
  /** Tốc độ tối đa khi bám theo ngón tay (px/giây). */
  speed: number;
  /** Nhân sát thương mỗi viên. */
  power: number;
  /** Số lần chịu đòn trong một mạng. */
  armor: number;
  /** Mở khoá sau khi qua chương này (0: có sẵn). */
  unlock: number;
};

export const SHIPS: Record<ShipId, Ship> = {
  vang: { id: 'vang', name: 'Gà Vàng Tia Chớp', speed: 620, power: 1, armor: 1, unlock: 0 },
  xanh: { id: 'xanh', name: 'Gà Xanh Bão Biển', speed: 520, power: 1, armor: 2, unlock: 0 },
  do: { id: 'do', name: 'Gà Đỏ Hoả Lực', speed: 470, power: 1.3, armor: 1, unlock: 0 },
  tim: { id: 'tim', name: 'Gà Tím Bóng Đêm', speed: 680, power: 1.2, armor: 2, unlock: 2 },
};
export const SHIP_IDS = Object.keys(SHIPS) as ShipId[];

/** Ba loại súng, đổi bằng bong bóng pha lê cùng màu; nhặt lại đúng màu đang dùng thì lên cấp. */
export type Weapon = 'vang' | 'laze' | 'bang';
export const WEAPONS: Record<Weapon, { name: string; cooldown: number }> = {
  vang: { name: 'Tia vàng', cooldown: 0.17 },
  laze: { name: 'Laze xanh', cooldown: 0.09 },
  bang: { name: 'Kim băng', cooldown: 0.075 },
};

// ---------------------------------------------------------------------------- thực thể

export type Input = { tx: number; ty: number; missile: boolean };

export type Player = {
  seat: number;
  name: string;
  ship: ShipId;
  x: number;
  y: number;
  tx: number;
  ty: number;
  alive: boolean;
  respawnT: number;
  invulnT: number;
  shieldT: number;
  hp: number;
  lives: number;
  weapon: Weapon;
  level: number;
  cooldown: number;
  missiles: number;
  corn: number;
  score: number;
  kills: number;
};

export type EnemyKind = 'hen' | 'helm' | 'brown' | 'boss';
export type Pattern = 'grid' | 'stream' | 'dive' | 'ring';

export type Enemy = {
  id: number;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  /** Chỗ trong đội hình (grid/dive) hoặc thứ tự trên đường bay (stream/ring). */
  slotX: number;
  slotY: number;
  idx: number;
  /** Đã vào tới chỗ (đang bay vào thì chưa bắn, chưa bổ nhào). */
  ready: boolean;
  diving: boolean;
  fireT: number;
  /** Giây trúng đạn gần nhất còn lại (để vẽ nháy trắng). */
  flashT: number;
};

export type Shot = {
  id: number;
  owner: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dmg: number;
  weapon: Weapon;
  pierce: number[] | null;
};
export type Egg = { id: number; x: number; y: number; vx: number; vy: number };
export type ItemKind = 'gun-vang' | 'gun-laze' | 'gun-bang' | 'star' | 'shield' | 'corn' | 'life';
export type Item = { id: number; kind: ItemKind; x: number; y: number; vx: number; vy: number };
export type Missile = { id: number; owner: number; x: number; y: number; t: number };

export type Phase = 'play' | 'clear' | 'won' | 'over';

export type Game = {
  v: 1;
  seed: number;
  rng: number;
  tick: number;
  chapter: number;
  wave: number;
  pattern: Pattern;
  /** Thời gian của đợt hiện tại (giây), dùng cho chuyển động đội hình. */
  waveT: number;
  diveT: number;
  phase: Phase;
  phaseT: number;
  nextId: number;
  players: Player[];
  enemies: Enemy[];
  shots: Shot[];
  eggs: Egg[];
  items: Item[];
  missiles: Missile[];
};

export type GameEvent =
  | { k: 'wave'; chapter: number; wave: number; boss: boolean }
  | { k: 'hit'; x: number; y: number }
  | { k: 'kill'; x: number; y: number; kind: EnemyKind; by: number }
  | { k: 'egg'; x: number; y: number }
  | { k: 'pickup'; seat: number; item: ItemKind; x: number; y: number }
  | { k: 'level'; seat: number; level: number; weapon: Weapon }
  | { k: 'newMissile'; seat: number }
  | { k: 'launch'; seat: number; x: number; y: number }
  | { k: 'blast'; x: number; y: number }
  | { k: 'hurt'; seat: number; x: number; y: number }
  | { k: 'die'; seat: number; x: number; y: number }
  | { k: 'clear'; chapter: number }
  | { k: 'won' }
  | { k: 'over' };

// ---------------------------------------------------------------------------- ngẫu nhiên có hạt giống

/** mulberry32: một số 32 bit làm trạng thái, lưu ngay trong trận để ảnh chụp và lưu ván không lệch. */
function rand(g: Game): number {
  let t = (g.rng = (g.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (g: Game, a: number, b: number) => a + rand(g) * (b - a);

// ---------------------------------------------------------------------------- tạo trận, đợt

export type PlayerSetup = { seat: number; name: string; ship: ShipId };
export type Carry = Pick<Player, 'lives' | 'weapon' | 'level' | 'missiles' | 'corn' | 'score'>;

export function newGame(opts: {
  seed: number;
  players: PlayerSetup[];
  chapter?: number;
  /** Mang sang từ chương trước (chơi tiếp ván đã lưu): mạng, súng, tên lửa, bắp, điểm. */
  carry?: (Carry | undefined)[];
}): Game {
  const n = opts.players.length;
  const g: Game = {
    v: 1,
    seed: opts.seed,
    rng: opts.seed | 0,
    tick: 0,
    chapter: Math.min(CHAPTERS, Math.max(1, opts.chapter ?? 1)),
    wave: 0,
    pattern: 'grid',
    waveT: 0,
    diveT: 0,
    phase: 'play',
    phaseT: 0,
    nextId: 1,
    players: opts.players.map((p, i) => {
      const x = n === 1 ? W / 2 : W * (i === 0 ? 0.35 : 0.65);
      const c = opts.carry?.[i];
      return {
        seat: p.seat,
        name: p.name,
        ship: p.ship,
        x,
        y: SPAWN_Y,
        tx: x,
        ty: SPAWN_Y,
        alive: true,
        respawnT: 0,
        invulnT: INVULN_S,
        shieldT: 0,
        hp: SHIPS[p.ship].armor,
        lives: c?.lives ?? START_LIVES,
        weapon: c?.weapon ?? 'vang',
        level: c?.level ?? 1,
        cooldown: 0,
        missiles: c?.missiles ?? 1,
        corn: c?.corn ?? 0,
        score: c?.score ?? 0,
        kills: 0,
      };
    }),
    enemies: [],
    shots: [],
    eggs: [],
    items: [],
    missiles: [],
  };
  return g;
}

export type WaveSpec = {
  pattern: Pattern;
  count: number;
  kinds: EnemyKind[];
  boss: boolean;
};

/** Đợt thứ `wave` (1–10) của chương `chapter`: đợt 10 là trùm, các đợt khác xoay vòng 4 kiểu bay. */
export function waveSpec(chapter: number, wave: number): WaveSpec {
  if (wave >= WAVES) return { pattern: 'grid', count: 1, kinds: ['boss'], boss: true };
  const patterns: Pattern[] = ['grid', 'stream', 'dive', 'ring'];
  const pattern = patterns[(wave - 1 + chapter - 1) % patterns.length]!;
  const base = pattern === 'grid' || pattern === 'dive' ? 15 : 12;
  const count = Math.min(24, Math.round(base + tier(chapter) * 2) + Math.floor(wave / 3));
  // Gà đội mũ và gà cướp biển xuất hiện dần từ chương 1 đợt sau, nhiều hơn ở các chương cuối.
  const kinds: EnemyKind[] = ['hen'];
  if (chapter > 1 || wave >= 4) kinds.push('brown');
  if (chapter > 2 || wave >= 7) kinds.push('helm');
  return { pattern, count, kinds, boss: false };
}

const HP: Record<EnemyKind, number> = { hen: 1, brown: 2, helm: 4, boss: 220 };
const SCORE: Record<EnemyKind, number> = { hen: 100, brown: 150, helm: 250, boss: 5000 };
/** Bán kính va chạm. */
export const RADIUS: Record<EnemyKind, number> = { hen: 19, brown: 19, helm: 20, boss: 62 };

function startWave(g: Game, events: GameEvent[]) {
  g.wave++;
  g.waveT = 0;
  g.diveT = 2;
  const spec = waveSpec(g.chapter, g.wave);
  g.pattern = spec.pattern;
  // Trận hai người: gà bền hơn một chút cho cân.
  const hpMul = (1 + tier(g.chapter) * 0.45) * (g.players.length > 1 ? 1.35 : 1);
  const cols = 6;
  for (let i = 0; i < spec.count; i++) {
    const kind = spec.boss ? 'boss' : spec.kinds[Math.floor(rand(g) * spec.kinds.length)]!;
    // Trùm không nhân theo chương hai lần: máu tăng 60% mỗi bậc khó (chương 5 khoảng gấp 3,4, chương 20 khoảng gấp 6,5).
    const hp = spec.boss
      ? Math.round(HP.boss * (1 + tier(g.chapter) * 0.6) * (g.players.length > 1 ? 1.4 : 1))
      : Math.round(HP[kind] * hpMul);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const slotX = spec.boss ? W / 2 : 36 + col * ((W - 72) / (cols - 1)) + (row % 2 ? 14 : 0) - 7;
    const slotY = spec.boss ? 150 : 110 + row * 52;
    g.enemies.push({
      id: g.nextId++,
      kind,
      hp,
      maxHp: hp,
      x: spec.boss ? W / 2 : slotX,
      y: spec.boss ? -90 : -40 - row * 50 - col * 6,
      slotX,
      slotY,
      idx: i,
      ready: false,
      diving: false,
      fireT: between(g, 1.2, 4),
      flashT: 0,
    });
  }
  events.push({ k: 'wave', chapter: g.chapter, wave: g.wave, boss: spec.boss });
}

// ---------------------------------------------------------------------------- một nhịp

export function step(g: Game, inputs: (Input | undefined)[]): GameEvent[] {
  const events: GameEvent[] = [];
  const dt = TICK;
  g.tick++;

  if (g.phase === 'won' || g.phase === 'over') return events;
  if (g.phase === 'clear') {
    g.phaseT -= dt;
    movePlayers(g, inputs, dt);
    moveFalling(g, dt, events);
    if (g.phaseT <= 0) {
      g.chapter++;
      g.wave = 0;
      g.phase = 'play';
      g.eggs = [];
    }
    return events;
  }
  if (g.wave === 0 || (g.enemies.length === 0 && g.wave < WAVES)) startWave(g, events);
  g.waveT += dt;

  movePlayers(g, inputs, dt);
  for (const p of g.players) if (p.alive) firePlayer(g, p, dt);
  launchMissiles(g, inputs, dt, events);
  moveEnemies(g, dt, events);
  moveShots(g, dt, events);
  moveFalling(g, dt, events);
  hitPlayers(g, events);

  if (g.enemies.length === 0 && g.wave >= WAVES) {
    if (g.chapter >= CHAPTERS) {
      g.phase = 'won';
      events.push({ k: 'won' });
    } else {
      g.phase = 'clear';
      g.phaseT = CLEAR_S;
      events.push({ k: 'clear', chapter: g.chapter });
    }
  }
  if (g.players.every((p) => p.lives <= 0 && !p.alive)) {
    g.phase = 'over';
    events.push({ k: 'over' });
  }
  return events;
}

function movePlayers(g: Game, inputs: (Input | undefined)[], dt: number) {
  g.players.forEach((p, i) => {
    const inp = inputs[i];
    if (inp) {
      p.tx = clamp(inp.tx, SHIP_MIN_X, SHIP_MAX_X);
      p.ty = clamp(inp.ty, SHIP_MIN_Y, SHIP_MAX_Y);
    }
    if (!p.alive) {
      if (p.lives > 0) {
        p.respawnT -= dt;
        if (p.respawnT <= 0) {
          p.alive = true;
          p.x = p.tx = g.players.length === 1 ? W / 2 : W * (i === 0 ? 0.35 : 0.65);
          p.y = p.ty = SPAWN_Y;
          p.hp = SHIPS[p.ship].armor;
          p.invulnT = INVULN_S;
        }
      }
      return;
    }
    const speed = SHIPS[p.ship].speed;
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;
    const d = Math.hypot(dx, dy);
    const max = speed * dt;
    if (d <= max) {
      p.x = p.tx;
      p.y = p.ty;
    } else {
      p.x += (dx / d) * max;
      p.y += (dy / d) * max;
    }
    p.invulnT = Math.max(0, p.invulnT - dt);
    p.shieldT = Math.max(0, p.shieldT - dt);
  });
}

/** Đạn của một lần bắn theo loại súng và cấp. Xuất riêng để kiểm thử và cho Cẩm nang. */
export function volley(
  weapon: Weapon,
  level: number,
): { dx: number; angle: number; dmg: number; pierce: boolean }[] {
  const out: { dx: number; angle: number; dmg: number; pierce: boolean }[] = [];
  if (weapon === 'vang') {
    // Tia vàng: tỏa quạt, cấp càng cao càng nhiều tia, mỗi tia đều nhau.
    // Cấp 1–2: một tia; mỗi hai cấp thêm một tia; cấp 10: sáu tia.
    const n = Math.min(6, 1 + Math.floor((level - 1) / 1.8));
    const spread = 0.09 + level * 0.008;
    for (let i = 0; i < n; i++)
      out.push({ dx: 0, angle: (i - (n - 1) / 2) * spread, dmg: 1, pierce: false });
  } else if (weapon === 'laze') {
    // Laze xanh: một tia thẳng xuyên qua gà, cấp lên thì mạnh hơn và thêm tia song song.
    const n = level >= 8 ? 3 : level >= 4 ? 2 : 1;
    const dmg = 0.55 + level * 0.09;
    for (let i = 0; i < n; i++)
      out.push({ dx: (i - (n - 1) / 2) * 12, angle: 0, dmg, pierce: true });
  } else {
    // Kim băng: hai hàng kim song song bắn rất nhanh, cấp lên thì thêm cặp kim hơi chéo.
    const pairs = 1 + Math.floor(level / 4);
    for (let i = 0; i < pairs; i++) {
      const a = i * 0.07;
      out.push({ dx: -6 - i * 6, angle: -a, dmg: 0.45 + level * 0.04, pierce: false });
      out.push({ dx: 6 + i * 6, angle: a, dmg: 0.45 + level * 0.04, pierce: false });
    }
  }
  return out;
}

function firePlayer(g: Game, p: Player, dt: number) {
  p.cooldown -= dt;
  if (p.cooldown > 0) return;
  p.cooldown += WEAPONS[p.weapon].cooldown;
  const speed = p.weapon === 'laze' ? 980 : p.weapon === 'bang' ? 860 : 720;
  const power = SHIPS[p.ship].power;
  for (const v of volley(p.weapon, p.level))
    g.shots.push({
      id: g.nextId++,
      owner: p.seat,
      x: p.x + v.dx,
      y: p.y - 34,
      vx: Math.sin(v.angle) * speed,
      vy: -Math.cos(v.angle) * speed,
      dmg: v.dmg * power,
      weapon: p.weapon,
      pierce: v.pierce ? [] : null,
    });
}

function launchMissiles(g: Game, inputs: (Input | undefined)[], dt: number, events: GameEvent[]) {
  g.players.forEach((p, i) => {
    if (inputs[i]?.missile && p.alive && p.missiles > 0) {
      p.missiles--;
      g.missiles.push({ id: g.nextId++, owner: p.seat, x: p.x, y: p.y - 30, t: MISSILE_DELAY_S });
      events.push({ k: 'launch', seat: p.seat, x: p.x, y: p.y });
    }
  });
  for (const m of g.missiles) {
    m.t -= dt;
    m.y += (H * 0.35 - m.y) * Math.min(1, dt * 6);
    if (m.t > 0) continue;
    events.push({ k: 'blast', x: m.x, y: m.y });
    g.eggs = [];
    for (const e of g.enemies) {
      if (e.y < -20) continue;
      damage(g, e, e.kind === 'boss' ? e.maxHp * 0.15 : MISSILE_DAMAGE, m.owner, events);
    }
  }
  g.missiles = g.missiles.filter((m) => m.t > 0);
  g.enemies = g.enemies.filter((e) => e.hp > 0);
}

function nearestPlayer(g: Game, x: number): Player | null {
  let best: Player | null = null;
  for (const p of g.players)
    if (p.alive && (!best || Math.abs(p.x - x) < Math.abs(best.x - x))) best = p;
  return best;
}

function moveEnemies(g: Game, dt: number, events: GameEvent[]) {
  const t = g.waveT;
  const n = g.enemies.length;
  // Đợt bổ nhào: thỉnh thoảng một con lao xuống phía người chơi rồi vòng lại chỗ cũ.
  if (g.pattern === 'dive') {
    g.diveT -= dt;
    if (g.diveT <= 0) {
      g.diveT = between(g, 1.1, 2.4) / (1 + (tier(g.chapter) + 1) * 0.15);
      const idle = g.enemies.filter((e) => e.ready && !e.diving && e.kind !== 'boss');
      const e = idle[Math.floor(rand(g) * idle.length)];
      if (e) e.diving = true;
    }
  }
  for (const e of g.enemies) {
    e.flashT = Math.max(0, e.flashT - dt);
    let tx = e.slotX;
    let ty = e.slotY;
    if (e.kind === 'boss') {
      tx = W / 2 + Math.sin(t * 0.7) * (W / 2 - 80);
      ty = 150 + Math.sin(t * 1.3) * 18;
    } else if (g.pattern === 'grid' || g.pattern === 'dive') {
      tx += Math.sin(t * 0.8) * 28;
      ty += Math.sin(t * 1.4 + e.idx * 0.4) * 5;
    } else if (g.pattern === 'stream') {
      const a = t * 0.75 - e.idx * 0.32;
      tx = W / 2 + (W / 2 - 34) * Math.sin(a);
      ty = 170 + 95 * Math.sin(2 * a + 0.6);
    } else if (g.pattern === 'ring') {
      const a = t * 0.85 + (e.idx / Math.max(1, n)) * Math.PI * 2;
      const cx = W / 2 + Math.sin(t * 0.45) * 50;
      tx = cx + Math.cos(a) * 112;
      ty = 210 + Math.sin(a) * 92;
    }
    if (e.diving) {
      const target = nearestPlayer(g, e.x);
      e.x += clamp((target?.x ?? e.x) - e.x, -150 * dt, 150 * dt);
      e.y += (230 + (tier(g.chapter) + 1) * 20) * dt;
      if (e.y > H + 40) {
        e.y = -40;
        e.diving = false;
        e.ready = false;
      }
    } else {
      // Bay về chỗ: lúc vào sân thì nhanh, đã vào rồi thì bám sát chuyển động đội hình.
      const k = e.ready ? Math.min(1, dt * 10) : Math.min(1, dt * 2.4);
      e.x += (tx - e.x) * k;
      e.y += (ty - e.y) * k;
      if (!e.ready && Math.hypot(tx - e.x, ty - e.y) < 6) e.ready = true;
    }
    // Thả trứng.
    if (!e.ready && !e.diving) continue;
    e.fireT -= dt;
    if (e.fireT > 0 || g.eggs.length >= MAX_EGGS || e.y < 0) continue;
    const rate = 1 + tier(g.chapter) * 0.22 + (g.players.length > 1 ? 0.25 : 0);
    if (e.kind === 'boss') {
      // Quạt trứng có khe hở để luồn qua: 5–8 quả, mỗi lượt lệch nửa nhịp so với lượt trước.
      e.fireT = 2.1 / rate;
      const fan = Math.min(8, 5 + Math.floor((tier(g.chapter) + 1) / 2));
      const skew = (g.tick / 60) % 2 < 1 ? 0 : 0.11;
      for (let i = 0; i < fan; i++) {
        const a = (i - (fan - 1) / 2) * 0.22 + skew;
        g.eggs.push({
          id: g.nextId++,
          x: e.x,
          y: e.y + 40,
          vx: Math.sin(a) * 170,
          vy: Math.cos(a) * 170,
        });
      }
      events.push({ k: 'egg', x: e.x, y: e.y + 40 });
    } else {
      e.fireT = between(g, 2.4, 6.5) / rate;
      const target = e.kind === 'brown' ? nearestPlayer(g, e.x) : null;
      const vy = 150 + (tier(g.chapter) + 1) * 14;
      const vx = target
        ? clamp(((target.x - e.x) / Math.max(1, target.y - e.y)) * vy, -120, 120)
        : 0;
      g.eggs.push({ id: g.nextId++, x: e.x, y: e.y + 16, vx, vy });
      events.push({ k: 'egg', x: e.x, y: e.y + 16 });
    }
  }
}

function damage(g: Game, e: Enemy, amount: number, by: number, events: GameEvent[]) {
  if (e.hp <= 0) return;
  e.hp -= amount;
  e.flashT = 0.08;
  if (e.hp > 0) return;
  const p = g.players.find((q) => q.seat === by);
  if (p) {
    p.score += SCORE[e.kind];
    p.kills++;
  }
  events.push({ k: 'kill', x: e.x, y: e.y, kind: e.kind, by });
  drop(g, e);
}

/** Hạ gà thì rơi đồ: túi bắp hay rơi nhất, bong bóng súng và sao hiếm hơn, trùm rơi cả một cơn mưa. */
function drop(g: Game, e: Enemy) {
  const put = (kind: ItemKind) =>
    g.items.push({
      id: g.nextId++,
      kind,
      x: e.x,
      y: e.y,
      vx: between(g, -40, 40),
      vy: between(g, -60, 20),
    });
  if (e.kind === 'boss') {
    for (let i = 0; i < 14; i++) put('corn');
    put('star');
    put('star');
    put((['gun-vang', 'gun-laze', 'gun-bang'] as const)[Math.floor(rand(g) * 3)]!);
    put('life');
    return;
  }
  const r = rand(g);
  if (r < 0.035) put((['gun-vang', 'gun-laze', 'gun-bang'] as const)[Math.floor(rand(g) * 3)]!);
  else if (r < 0.06) put('star');
  else if (r < 0.072) put('shield');
  else if (r < 0.075) put('life');
  else if (r < 0.5) put('corn');
}

function moveShots(g: Game, dt: number, events: GameEvent[]) {
  for (const s of g.shots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    for (const e of g.enemies) {
      if (e.hp <= 0) continue;
      const r = RADIUS[e.kind] + (s.weapon === 'laze' ? 5 : 3);
      if (Math.abs(s.x - e.x) > r || Math.abs(s.y - e.y) > r) continue;
      if (Math.hypot(s.x - e.x, s.y - e.y) > r) continue;
      if (s.pierce) {
        if (s.pierce.includes(e.id)) continue;
        s.pierce.push(e.id);
      } else s.y = -999;
      events.push({ k: 'hit', x: s.x, y: s.y < -900 ? e.y + RADIUS[e.kind] * 0.5 : s.y });
      damage(g, e, s.dmg, s.owner, events);
      if (!s.pierce) break;
    }
  }
  g.shots = g.shots.filter((s) => s.y > -40 && s.x > -40 && s.x < W + 40);
  g.enemies = g.enemies.filter((e) => e.hp > 0);
}

function moveFalling(g: Game, dt: number, events: GameEvent[]) {
  for (const e of g.eggs) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
  }
  g.eggs = g.eggs.filter((e) => e.y < H + 20 && e.x > -20 && e.x < W + 20);
  for (const it of g.items) {
    it.vy = Math.min(150, it.vy + 220 * dt);
    it.vx *= 1 - dt * 1.5;
    it.x = clamp(it.x + it.vx * dt, 12, W - 12);
    it.y += it.vy * dt;
    for (const p of g.players) {
      if (!p.alive) continue;
      if (Math.hypot(p.x - it.x, p.y - it.y) > 34) continue;
      pickup(g, p, it.kind, events, it);
      it.y = H + 999;
      break;
    }
  }
  g.items = g.items.filter((it) => it.y < H + 30);
}

export function pickup(
  g: Game,
  p: Player,
  kind: ItemKind,
  events: GameEvent[],
  at = { x: p.x, y: p.y },
) {
  events.push({ k: 'pickup', seat: p.seat, item: kind, x: at.x, y: at.y });
  if (kind === 'corn') {
    p.corn++;
    p.score += 10;
    if (p.corn >= CORN_PER_MISSILE) {
      p.corn -= CORN_PER_MISSILE;
      p.missiles++;
      events.push({ k: 'newMissile', seat: p.seat });
    }
    return;
  }
  p.score += 50;
  if (kind === 'shield') p.shieldT = SHIELD_S;
  else if (kind === 'life') p.lives++;
  else if (kind === 'star') {
    p.level = Math.min(MAX_LEVEL, p.level + 1);
    events.push({ k: 'level', seat: p.seat, level: p.level, weapon: p.weapon });
  } else {
    const w = kind.slice(4) as Weapon;
    // Cùng màu súng đang dùng thì lên một cấp; khác màu thì đổi súng, giữ nguyên cấp.
    if (w === p.weapon) p.level = Math.min(MAX_LEVEL, p.level + 1);
    else p.weapon = w;
    events.push({ k: 'level', seat: p.seat, level: p.level, weapon: p.weapon });
  }
}

function hitPlayers(g: Game, events: GameEvent[]) {
  for (const p of g.players) {
    if (!p.alive) continue;
    const safe = p.invulnT > 0 || p.shieldT > 0;
    let hit = false;
    for (const e of g.eggs) {
      if (Math.abs(e.x - p.x) > 16 || Math.abs(e.y - p.y) > 18) continue;
      if (Math.hypot(e.x - p.x, (e.y - p.y) * 0.9) > 15) continue;
      e.y = H + 999;
      if (!safe) hit = true;
    }
    for (const e of g.enemies) {
      const r = RADIUS[e.kind] + 12;
      if (Math.hypot(e.x - p.x, e.y - p.y) > r) continue;
      // Đâm vào gà: gà thường nổ luôn, trùm thì không.
      if (e.kind !== 'boss') damage(g, e, 999, p.seat, events);
      if (!safe) hit = true;
    }
    g.enemies = g.enemies.filter((e) => e.hp > 0);
    if (!hit) continue;
    p.hp--;
    p.invulnT = 1;
    events.push({ k: 'hurt', seat: p.seat, x: p.x, y: p.y });
    if (p.hp > 0) continue;
    p.alive = false;
    p.lives--;
    p.respawnT = RESPAWN_S;
    // Mất mạng thì súng tụt hai cấp, như mất một phần trang bị.
    p.level = Math.max(1, p.level - 2);
    events.push({ k: 'die', seat: p.seat, x: p.x, y: p.y });
  }
  g.eggs = g.eggs.filter((e) => e.y < H + 20);
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Người chơi rời trận giữa chừng: phi thuyền rút khỏi màn như hết mạng, không bắn tiếp ở chỗ cũ. */
export function retire(g: Game, seat: number) {
  const p = g.players.find((q) => q.seat === seat);
  if (!p) return;
  p.alive = false;
  p.lives = 0;
}

/** Hết ván hay chưa, và tổng điểm cả đội. */
export const teamScore = (g: Game) => g.players.reduce((s, p) => s + p.score, 0);

export function isGame(x: unknown): x is Game {
  const g = x as Game;
  return (
    !!g &&
    typeof g === 'object' &&
    g.v === 1 &&
    Array.isArray(g.players) &&
    Array.isArray(g.enemies) &&
    typeof g.chapter === 'number' &&
    typeof g.rng === 'number'
  );
}
