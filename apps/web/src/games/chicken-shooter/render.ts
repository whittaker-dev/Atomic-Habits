import { H, W, beam, isNoel, type Game, type GameEvent } from './engine';
import type { Baked, SpriteId } from './sprites';

// Vẽ một khung hình của Chicken Shooter lên canvas 2D: nền vũ trụ (tinh vân, hành tinh, sao trôi ba
// lớp), gà, trùm, đạn, trứng, bong bóng vật phẩm, phi thuyền, cùng các hiệu ứng (nổ, lông gà bay,
// sóng nổ tên lửa, chữ điểm bay lên, tuyết của chương Noel). Sân chơi là khung 360×640 logic, phóng to
// vừa màn hình và đặt sát đáy; phần thừa phía trên dành cho thanh thông tin (vẽ bằng DOM).

export type View = { w: number; h: number; dpr: number };
export type Layout = { s: number; ox: number; oy: number };

export function layout(v: View): Layout {
  const s = Math.min(v.w / W, v.h / H);
  return { s, ox: (v.w - W * s) / 2, oy: v.h - H * s };
}

/** Đổi toạ độ màn hình (px CSS) sang toạ độ sân. */
export const toField = (l: Layout, x: number, y: number) => ({
  x: (x - l.ox) / l.s,
  y: (y - l.oy) / l.s,
});

type Particle = {
  kind: 'spark' | 'ring' | 'boom' | 'feather' | 'smoke' | 'star' | 'snow';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  rot: number;
  vr: number;
  color: string;
};
type Popup = { x: number; y: number; text: string; life: number; color: string };

export type Fx = {
  parts: Particle[];
  pops: Popup[];
  shake: number;
  flash: number;
  snow: Particle[];
};

export const createFx = (): Fx => ({ parts: [], pops: [], shake: 0, flash: 0, snow: [] });

/** Khoảng từ đầu viên đạn tới tâm hình đạn sao chổi (hình cao ~65, đầu ở 16% từ trên xuống). */
const BOLT_TAIL = 22;

/** Người chọn giảm chuyển động: không rung màn, không loé trắng cả màn (loé nháy dễ gây khó chịu). */
const reducedMotion = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function burst(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  colors: string[],
  speed: number,
  size: number,
) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = rnd(0.3, 1) * speed;
    fx.parts.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: rnd(0.5, 1) * size,
      life: rnd(0.35, 0.7),
      max: 0.7,
      rot: 0,
      vr: 0,
      color: colors[i % colors.length]!,
    });
  }
}

/** Biến sự kiện của luật thành hiệu ứng. `local`: ghế của người chơi trên máy này (điểm bay lên). */
export function applyEvents(fx: Fx, events: GameEvent[], local: number | null) {
  for (const e of events) {
    if (e.k === 'hit') burst(fx, e.x, e.y, 3, ['#fff6c8', '#ffd23d'], 90, 3);
    else if (e.k === 'kill') {
      const boss = e.kind === 'boss';
      burst(
        fx,
        e.x,
        e.y,
        boss ? 60 : 14,
        ['#ffd23d', '#ff8a1a', '#fff6c8', '#ff4a3d'],
        boss ? 320 : 170,
        boss ? 8 : 5,
      );
      fx.parts.push({
        kind: 'boom',
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        r: boss ? 2.8 : 1,
        life: boss ? 0.6 : 0.38,
        max: boss ? 0.6 : 0.38,
        rot: rnd(-0.5, 0.5),
        vr: 0,
        color: '',
      });
      for (let i = 0; i < (boss ? 30 : 6); i++)
        fx.parts.push({
          kind: 'feather',
          x: e.x + rnd(-10, 10),
          y: e.y + rnd(-10, 10),
          vx: rnd(-90, 90),
          vy: rnd(-120, 20),
          r: 1,
          life: rnd(0.9, 1.5),
          max: 1.5,
          rot: rnd(0, 6),
          vr: rnd(-6, 6),
          color: e.kind === 'brown' ? '#d9894a' : '#ffffff',
        });
      if (boss) {
        fx.shake = Math.max(fx.shake, 0.6);
        fx.flash = Math.max(fx.flash, 0.5);
      }
      if (local === null || e.by === local)
        fx.pops.push({
          x: e.x,
          y: e.y - 10,
          text: boss ? '+5000' : e.kind === 'helm' ? '+250' : e.kind === 'brown' ? '+150' : '+100',
          life: 0.8,
          color: boss ? '#ffd23d' : '#ffffff',
        });
    } else if (e.k === 'pickup') {
      for (let i = 0; i < 6; i++)
        fx.parts.push({
          kind: 'star',
          x: e.x,
          y: e.y,
          vx: rnd(-80, 80),
          vy: rnd(-110, -20),
          r: rnd(3, 5),
          life: 0.5,
          max: 0.5,
          rot: 0,
          vr: 0,
          color: e.item === 'leg' ? '#ffd23d' : '#bfe8ff',
        });
    } else if (e.k === 'blast') {
      fx.flash = 0.9;
      fx.shake = Math.max(fx.shake, 0.7);
      fx.parts.push({
        kind: 'ring',
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        r: 20,
        life: 0.6,
        max: 0.6,
        rot: 0,
        vr: 900,
        color: '#ffffff',
      });
      burst(fx, e.x, e.y, 50, ['#fff6c8', '#ffd23d', '#ff8a1a'], 420, 7);
    } else if (e.k === 'die' || e.k === 'hurt') {
      const die = e.k === 'die';
      burst(
        fx,
        e.x,
        e.y,
        die ? 40 : 10,
        die ? ['#ff4a3d', '#ffd23d', '#7fe3ff', '#ffffff'] : ['#7fe3ff', '#ffffff'],
        die ? 260 : 140,
        die ? 6 : 4,
      );
      if (die)
        for (let i = 0; i < 8; i++)
          fx.parts.push({
            kind: 'smoke',
            x: e.x,
            y: e.y,
            vx: rnd(-40, 40),
            vy: rnd(-40, 10),
            r: rnd(10, 18),
            life: 0.9,
            max: 0.9,
            rot: 0,
            vr: 0,
            color: '#4a3f6a',
          });
      if (local === null || e.seat === local) fx.shake = Math.max(fx.shake, die ? 0.5 : 0.25);
    } else if (e.k === 'launch') {
      for (let i = 0; i < 10; i++)
        fx.parts.push({
          kind: 'smoke',
          x: e.x + rnd(-6, 6),
          y: e.y,
          vx: rnd(-20, 20),
          vy: rnd(40, 90),
          r: rnd(6, 10),
          life: 0.6,
          max: 0.6,
          rot: 0,
          vr: 0,
          color: '#c9c3dc',
        });
    }
  }
  // Giữ số hạt trong tầm: máy yếu không giật khi trùm nổ.
  if (fx.parts.length > 700) fx.parts.splice(0, fx.parts.length - 700);
}

export function stepFx(fx: Fx, dt: number, noel: boolean) {
  for (const p of fx.parts) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'spark' || p.kind === 'star') {
      p.vx *= 1 - dt * 3;
      p.vy = p.vy * (1 - dt * 3) + 60 * dt;
    } else if (p.kind === 'feather') {
      p.vx = p.vx * (1 - dt * 2) + Math.sin(p.life * 6 + p.rot) * 40 * dt;
      p.vy = Math.min(70, p.vy + 160 * dt);
      p.rot += p.vr * dt;
    } else if (p.kind === 'ring') p.r += p.vr * dt;
    else if (p.kind === 'smoke') p.r += 14 * dt;
  }
  fx.parts = fx.parts.filter((p) => p.life > 0);
  for (const q of fx.pops) {
    q.life -= dt;
    q.y -= 38 * dt;
  }
  fx.pops = fx.pops.filter((q) => q.life > 0);
  fx.shake = Math.max(0, fx.shake - dt * 1.6);
  fx.flash = Math.max(0, fx.flash - dt * 2.2);
  // Tuyết rơi suốt chương Noel.
  if (noel) {
    while (fx.snow.length < 70)
      fx.snow.push({
        kind: 'snow',
        x: rnd(0, W),
        y: rnd(-H, 0),
        vx: rnd(-10, 10),
        vy: rnd(30, 70),
        r: rnd(1.2, 3.2),
        life: 1,
        max: 1,
        rot: rnd(0, 6),
        vr: 0,
        color: '#ffffff',
      });
    for (const s of fx.snow) {
      s.y += s.vy * dt;
      s.x += (s.vx + Math.sin(s.y / 40 + s.rot) * 14) * dt;
      if (s.y > H + 6) {
        s.y = -6;
        s.x = rnd(0, W);
      }
    }
  } else fx.snow = [];
}

// ---------------------------------------------------------------------------- nền vũ trụ

let bgCache: { key: string; canvas: HTMLCanvasElement } | null = null;

/** Nền tĩnh (trời, tinh vân, hành tinh) vẽ một lần cho mỗi cỡ màn hình và mỗi chương. */
function background(v: View, l: Layout, chapter: number): HTMLCanvasElement {
  const key = `${v.w}x${v.h}@${v.dpr}:${chapter}`;
  if (bgCache?.key === key) return bgCache.canvas;
  const cv = document.createElement('canvas');
  cv.width = Math.round(v.w * v.dpr);
  cv.height = Math.round(v.h * v.dpr);
  const c = cv.getContext('2d')!;
  c.scale(v.dpr, v.dpr);
  const noel = isNoel(chapter);
  const sky = c.createLinearGradient(0, 0, v.w * 0.3, v.h);
  if (noel) {
    sky.addColorStop(0, '#0a1030');
    sky.addColorStop(0.55, '#14205a');
    sky.addColorStop(1, '#1b3a7a');
  } else {
    // Mỗi chương một sắc trời, cùng họ tím xanh của banner.
    const tint = [
      ['#0c0a3e', '#2a1a8a', '#0e2f8f'],
      ['#120a3a', '#3a1680', '#1a2a8a'],
      ['#08143e', '#173a8a', '#2a1a7a'],
      ['#1a0a34', '#4a1670', '#16306e'],
    ][(chapter - 1) % 4]!;
    sky.addColorStop(0, tint[0]!);
    sky.addColorStop(0.55, tint[1]!);
    sky.addColorStop(1, tint[2]!);
  }
  c.fillStyle = sky;
  c.fillRect(0, 0, v.w, v.h);
  // Tinh vân: vài đám mây màu mờ, như nền banner.
  c.filter = 'blur(40px)';
  const clouds = noel
    ? [
        ['#3a6ad8', 0.75, 0.3],
        ['#7a4ad8', 0.15, 0.65],
        ['#2ab0c8', 0.85, 0.85],
      ]
    : [
        ['#8a3ad8', 0.78, 0.32],
        ['#1f7ae0', 0.12, 0.66],
        ['#d83a9a', 0.85, 0.85],
      ];
  for (const [col, fx, fy] of clouds) {
    c.globalAlpha = 0.45;
    c.fillStyle = col as string;
    c.beginPath();
    c.ellipse(
      v.w * (fx as number),
      v.h * (fy as number),
      v.w * 0.45,
      v.h * 0.16,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.filter = 'none';
  c.globalAlpha = 1;
  // Hành tinh xanh góc trái và hành tinh tím có vành bên phải, theo cỡ sân.
  const s = l.s;
  const planet = (x: number, y: number, r: number, a: string, b: string, d: string) => {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, a);
    g.addColorStop(0.55, b);
    g.addColorStop(1, d);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  planet(l.ox - 10 * s, l.oy + 130 * s, 90 * s, '#7fd8ff', '#2b7be0', '#0d2a7a');
  c.fillStyle = 'rgba(63,211,160,.5)';
  c.beginPath();
  c.ellipse(l.ox + 20 * s, l.oy + 110 * s, 34 * s, 14 * s, -0.3, 0, Math.PI * 2);
  c.fill();
  planet(l.ox + 330 * s, l.oy + 470 * s, 40 * s, '#d6b8ff', '#7a4ad8', '#3a1f8a');
  c.strokeStyle = 'rgba(224,200,255,.7)';
  c.lineWidth = 4 * s;
  c.beginPath();
  c.ellipse(l.ox + 330 * s, l.oy + 470 * s, 66 * s, 11 * s, -0.32, 0, Math.PI * 2);
  c.stroke();
  const mx = l.ox + 180 * s;
  const my = l.oy + 640 * s + 330 * s;
  const mr = 400 * s;
  const moon = c.createLinearGradient(0, my - mr, 0, my - mr + 90 * s);
  moon.addColorStop(0, noel ? '#e8f0ff' : '#b9a8e8');
  moon.addColorStop(1, noel ? '#9fb2e0' : '#6a58b8');
  c.fillStyle = moon;
  c.strokeStyle = '#0b1650';
  c.lineWidth = 4 * s;
  c.beginPath();
  c.arc(mx, my, mr, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = noel ? 'rgba(80,100,170,.35)' : 'rgba(40,24,110,.35)';
  for (const [dx, dy, rx] of [
    [-120, 24, 22],
    [-30, 44, 14],
    [70, 18, 18],
    [140, 52, 11],
    [10, 12, 9],
  ] as const) {
    c.beginPath();
    // Hố bám theo độ cong của vòm: mép vòm ở độ lệch dx nằm tại my − √(mr² − dx²).
    const top = my - Math.sqrt(mr * mr - (dx * s) ** 2);
    c.ellipse(mx + dx * s, top + dy * s, rx * s, rx * 0.45 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  bgCache = { key, canvas: cv };
  return cv;
}

/** Số giả ngẫu nhiên 0..1 cố định theo chỉ số (băm), để sao rải đều mà không phải lưu vị trí. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Sao trôi ba lớp (gần trôi nhanh hơn), toạ độ cố định theo chỉ số nên không cần lưu. */
function stars(c: CanvasRenderingContext2D, v: View, t: number) {
  c.fillStyle = '#ffffff';
  for (let layer = 0; layer < 3; layer++) {
    const n = 26 + layer * 10;
    const speed = 8 + layer * 16;
    const r = 0.7 + layer * 0.45;
    c.globalAlpha = 0.45 + layer * 0.2;
    for (let i = 0; i < n; i++) {
      const x = hash(i + layer * 1000);
      const y0 = hash(i * 7 + layer * 1000 + 500);
      const y = (((y0 * v.h + t * speed) % v.h) + v.h) % v.h;
      c.beginPath();
      c.arc(x * v.w, y, r, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------------------- vẽ một khung

export type DrawOpts = {
  sprites: Record<SpriteId, Baked>;
  /** Ghế của người chơi trên máy này (để ghi tên người kia khi chơi đôi). */
  local: number | null;
  /** Vị trí phi thuyền của mình đoán trước trên máy khách (không chờ chủ phòng). */
  ownPos?: { x: number; y: number } | null;
};

export function draw(
  c: CanvasRenderingContext2D,
  v: View,
  g: Game,
  fx: Fx,
  t: number,
  o: DrawOpts,
) {
  const l = layout(v);
  const S = o.sprites;
  c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
  c.drawImage(background(v, l, g.chapter), 0, 0, v.w, v.h);
  stars(c, v, t);

  const calm = reducedMotion();
  const shake = fx.shake > 0 && !calm ? fx.shake * 7 : 0;
  c.save();
  c.translate(l.ox + (shake ? rnd(-shake, shake) : 0), l.oy + (shake ? rnd(-shake, shake) : 0));
  c.scale(l.s, l.s);

  const put = (id: SpriteId, x: number, y: number, scale = 1, rot = 0, alpha = 1) => {
    const b = S[id];
    if (!b) return;
    const w = b.w * scale;
    const h = b.h * scale;
    if (alpha !== 1) c.globalAlpha = alpha;
    if (rot) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.drawImage(b.img, -w / 2, -h / 2, w, h);
      c.restore();
    } else c.drawImage(b.img, x - w / 2, y - h / 2, w, h);
    if (alpha !== 1) c.globalAlpha = 1;
  };
  const noel = isNoel(g.chapter);

  // Bong bóng vật phẩm và đùi gà.
  for (const it of g.items) {
    const bob = Math.sin(t * 4 + it.id) * 0.08;
    if (it.kind === 'leg') put('leg', it.x, it.y, 1, bob * 3);
    else {
      put('bubble', it.x, it.y, 1 + bob * 0.3);
      const icon: SpriteId =
        it.kind === 'star'
          ? 'i-star'
          : it.kind === 'shield'
            ? 'i-shield'
            : it.kind === 'life'
              ? 'i-life'
              : (`i-${it.kind}` as SpriteId);
      put(icon, it.x, it.y, 1, bob);
    }
  }

  // Gà và trùm.
  for (const e of g.enemies) {
    const hitPop = e.flashT > 0 ? 1.08 : 1;
    const flap = Math.sin(t * 10 + e.id) * 0.06;
    if (e.kind === 'boss') {
      put(noel ? 'boss-noel' : 'boss', e.x, e.y, hitPop, flap * 0.3);
      continue;
    }
    const id: SpriteId = e.kind === 'helm' ? 'helm' : e.kind === 'brown' ? 'brown' : 'hen';
    put(id, e.x, e.y, hitPop, e.diving ? 0.25 : flap);
    if (noel && e.kind !== 'helm') put('hat', e.x - 2, e.y - 16, 0.85, flap - 0.15);
  }

  // Trứng.
  for (const e of g.eggs) put('egg', e.x, e.y, 1, Math.sin(t * 8 + e.id) * 0.3);

  // Đạn Tia vàng: xoay theo hướng bay.
  for (const s of g.shots) {
    const sp = Math.hypot(s.vx, s.vy) || 1;
    put(
      'bolt-vang',
      s.x - (s.vx / sp) * BOLT_TAIL,
      s.y - (s.vy / sp) * BOLT_TAIL,
      1,
      Math.atan2(s.vx, -s.vy),
    );
  }

  // Laze xanh: luồng sáng liền từ mũi phi thuyền lên tới đỉnh màn, to dần theo cấp, rung nhẹ.
  const top = -l.oy / l.s - 10;
  c.globalCompositeOperation = 'lighter';
  for (const p of g.players) {
    if (!p.alive || p.weapon !== 'laze') continue;
    const pos = o.ownPos && p.seat === o.local ? o.ownPos : p;
    const half = beam(p.level).half * (calm ? 1 : 1 + Math.sin(t * 45 + p.seat) * 0.12);
    const y0 = pos.y - 24;
    c.fillStyle = 'rgba(70,230,100,.28)';
    c.fillRect(pos.x - half * 2.2, top, half * 4.4, y0 - top);
    c.fillStyle = '#5ee06a';
    c.fillRect(pos.x - half, top, half * 2, y0 - top);
    c.fillStyle = '#efffe4';
    c.fillRect(pos.x - half * 0.45, top, half * 0.9, y0 - top);
    c.beginPath();
    c.arc(pos.x, y0, half * 1.7, 0, Math.PI * 2);
    c.fill();
  }

  // Sét xanh: đường gấp khúc nối các con gà trúng sét, mỗi khung hình gấp một kiểu (trừ khi giảm chuyển động).
  for (const a of g.arcs) {
    const pts = a.pts.slice();
    const own = o.ownPos && a.owner === o.local ? o.ownPos : null;
    if (own) {
      pts[0] = own.x;
      pts[1] = own.y - 30;
    }
    c.globalAlpha = Math.min(1, a.t / 0.06);
    c.beginPath();
    c.moveTo(pts[0]!, pts[1]!);
    for (let k = 2; k + 1 < pts.length; k += 2) {
      const x0 = pts[k - 2]!;
      const y0 = pts[k - 1]!;
      const dx = pts[k]! - x0;
      const dy = pts[k + 1]! - y0;
      const len = Math.hypot(dx, dy) || 1;
      for (let j = 1; j < 6; j++) {
        const off = calm ? 0 : rnd(-8, 8);
        c.lineTo(x0 + (dx * j) / 6 - (dy / len) * off, y0 + (dy * j) / 6 + (dx / len) * off);
      }
      c.lineTo(pts[k]!, pts[k + 1]!);
    }
    c.lineJoin = 'round';
    for (const [w, col] of [
      [8, 'rgba(70,150,255,.45)'],
      [3.5, '#9fd8ff'],
      [1.5, '#ffffff'],
    ] as const) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';

  // Tên lửa đang bay lên, nhả khói vàng phía sau (khói là hiệu ứng thuần hình, không thuộc luật).
  for (const m of g.missiles) {
    put('rocket', m.x, m.y, 1.3);
    fx.parts.push({
      kind: 'smoke',
      x: m.x + rnd(-4, 4),
      y: m.y + 18,
      vx: rnd(-10, 10),
      vy: rnd(30, 60),
      r: rnd(4, 7),
      life: 0.4,
      max: 0.4,
      rot: 0,
      vr: 0,
      color: '#ffd23d',
    });
  }

  // Phi thuyền.
  for (const p of g.players) {
    if (!p.alive) continue;
    const pos = o.ownPos && p.seat === o.local ? o.ownPos : p;
    const blink = p.invulnT > 0 && Math.floor(t * 12) % 2 === 0 ? 0.35 : 1;
    const tilt = Math.max(-0.25, Math.min(0.25, (p.tx - p.x) / 120));
    put(`ship-${p.ship}` as SpriteId, pos.x, pos.y + 6, 1, tilt, blink);
    if (p.shieldT > 0)
      put(
        'bubble',
        pos.x,
        pos.y + 2,
        1.8,
        0,
        p.shieldT < 1.5 && Math.floor(t * 8) % 2 ? 0.35 : 0.85,
      );
    if (g.players.length > 1 && p.seat !== o.local) {
      c.font = '900 12px Grandstander, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = '#0b1650';
      c.fillStyle = '#ffffff';
      c.strokeText(p.name, pos.x, pos.y + 44);
      c.fillText(p.name, pos.x, pos.y + 44);
    }
  }

  // Hiệu ứng.
  for (const p of fx.parts) {
    const a = Math.max(0, p.life / p.max);
    if (p.kind === 'feather') {
      put('feather', p.x, p.y, 1, p.rot, Math.min(1, a * 1.5));
      continue;
    }
    if (p.kind === 'boom') {
      // Bật từ nửa cỡ lên quá cỡ một chút rồi đứng lại, mờ dần ở phần ba cuối.
      const k = 1 - a;
      const pop = k < 0.35 ? 0.5 + (k / 0.35) * 0.65 : 1.15 - Math.min(1, (k - 0.35) / 0.3) * 0.15;
      put('boom', p.x, p.y, pop * p.r, p.rot, Math.min(1, a * 3));
      continue;
    }
    c.globalAlpha = a;
    if (p.kind === 'ring') {
      c.strokeStyle = p.color;
      c.lineWidth = 9 * a + 3;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.stroke();
    } else if (p.kind === 'smoke') {
      c.globalAlpha = a * 0.5;
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    } else if (p.kind === 'star') {
      c.fillStyle = p.color;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? p.r * 0.4 : p.r;
        const ang = (i * Math.PI) / 4;
        c[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r);
      }
      c.fill();
    } else {
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, Math.PI * 2);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  for (const s of fx.snow) {
    c.globalAlpha = 0.85;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;

  // Chữ điểm bay lên.
  c.font = '900 14px Grandstander, sans-serif';
  c.textAlign = 'center';
  for (const q of fx.pops) {
    c.globalAlpha = Math.min(1, q.life * 2);
    c.lineWidth = 3;
    c.strokeStyle = '#2a1300';
    c.strokeText(q.text, q.x, q.y);
    c.fillStyle = q.color;
    c.fillText(q.text, q.x, q.y);
  }
  c.globalAlpha = 1;

  // Thanh máu trùm.
  const boss = g.enemies.find((e) => e.kind === 'boss');
  if (boss) {
    const bw = W - 60;
    const x = 30;
    const y = 74;
    c.fillStyle = '#0b1650';
    roundRect(c, x - 3, y - 3, bw + 6, 16, 8);
    c.fill();
    const grad = c.createLinearGradient(0, y, 0, y + 10);
    grad.addColorStop(0, '#ff8a7e');
    grad.addColorStop(1, '#d4231a');
    c.fillStyle = grad;
    roundRect(c, x, y, Math.max(0, (bw * boss.hp) / boss.maxHp), 10, 5);
    c.fill();
  }
  c.restore();

  if (fx.flash > 0 && !calm) {
    c.globalAlpha = Math.min(0.8, fx.flash);
    c.fillStyle = '#fffbe8';
    c.fillRect(0, 0, v.w, v.h);
    c.globalAlpha = 1;
  }
}

function roundRect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
