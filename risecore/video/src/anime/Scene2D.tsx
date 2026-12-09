import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp} from '../theme';
import {rng} from '../voxel/data';
import {Fx, Look, SceneState} from './data';
import {Campfire, ChargeBlast, SpiralBeam, ClashBeams, Clouds, Confetti, Desk, DizzyStars, DragonBalls, Grandpa, Guardian, LongHairRival, Pod, Skyline, SpiritBomb, Sword} from './Props';

// Cảnh 2D "điện ảnh": nhân vật vẽ kiểu anime (mảng màu + viền mực + viền sáng) đứng trước bầu trời đổi màu theo cảnh.
// Toạ độ thế giới = toạ độ khung 1080×1920; máy quay là phép zoom quanh 1 điểm.
const W = 1080;
const H = 1920;
const HORIZON = 1250; // mép trên mặt đất
const FEET = 1330; // chân nhân vật (ngay trên khung phụ đề)
const FIG = 0.85; // nhân vật vẽ cao ~1010 đơn vị → ~860px

// ---------- Màu ----------
type Pal = {top: string; mid: string; bottom: string; far: string; near: string; ground: string; orb?: {x: number; y: number; r: number; c: string}};

const NIGHT: Pal = {top: '#0B1030', mid: '#2A2F6B', bottom: '#6B4FA0', far: '#1C1A44', near: '#110F2C', ground: '#07061A', orb: {x: 790, y: 560, r: 105, c: '#E8E6FF'}};
const GOLD: Pal = {top: '#2E1C00', mid: '#A86A08', bottom: '#FFD86B', far: '#4A3006', near: '#241602', ground: '#100A00'};
const PAL: Record<Fx, Pal> = {
  intro: NIGHT,
  baby: {top: '#05061A', mid: '#1A1F5A', bottom: '#5A3A8A', far: '#20184A', near: '#120C2C', ground: '#08061A'},
  grandpa: {top: '#0E2A1E', mid: '#2E6A3E', bottom: '#B8D880', far: '#1E4A2A', near: '#0E2A18', ground: '#07160C', orb: {x: 820, y: 900, r: 120, c: '#FFE8A0'}},
  fall: {top: '#2A6AB0', mid: '#6AB0E0', bottom: '#D8F0C8', far: '#3A7A4A', near: '#245A30', ground: '#123A1A'},
  dragonballs: {top: '#3A1A40', mid: '#C0603A', bottom: '#FFC870', far: '#7A3A30', near: '#4A2018', ground: '#200C08', orb: {x: 540, y: 1150, r: 190, c: '#FFE0A0'}},
  training: {top: '#1A5AA0', mid: '#4AA8E0', bottom: '#C8EEF4', far: '#2A7A9A', near: '#1A5A6A', ground: '#C8B070'},
  champion: {top: '#2A4A9A', mid: '#6A9AE0', bottom: '#FFE0A0', far: '#5A5A7A', near: '#3A3A5A', ground: '#2A2030'},
  brother: {top: '#120608', mid: '#4A1A1A', bottom: '#A0502A', far: '#2A0E0E', near: '#160606', ground: '#0A0303'},
  otherworld: {top: '#3A2A6A', mid: '#E0A0C0', bottom: '#FFE8B0', far: '#C090B0', near: '#9A6A9A', ground: '#5A3A6A', orb: {x: 540, y: 820, r: 160, c: '#FFF4D0'}},
  clash: {top: '#1A1030', mid: '#5A3A6A', bottom: '#D08A5A', far: '#3A2440', near: '#22142A', ground: '#100A14'},
  trust: {top: '#101418', mid: '#3A4A50', bottom: '#8A9A8A', far: '#2A3438', near: '#161C20', ground: '#0A0E10'},
  spiritbomb: {top: '#0A1030', mid: '#2A3A8A', bottom: '#7A9AE0', far: '#1A2458', near: '#0E1438', ground: '#060A1C'},
  study: {top: '#2A1A30', mid: '#7A4A5A', bottom: '#E8A870', far: '#4A2A3A', near: '#2A1820', ground: '#1A0E12', orb: {x: 830, y: 760, r: 110, c: '#FFE0A0'}},
  outburst: {top: '#140406', mid: '#5A1218', bottom: '#C04A2A', far: '#300A0C', near: '#180406', ground: '#0A0203'},
  wild: {top: '#081420', mid: '#1E3A4A', bottom: '#4A7A6A', far: '#14283A', near: '#0A1A22', ground: '#050C10', orb: {x: 800, y: 600, r: 120, c: '#F4F0D0'}},
  mentor: {top: '#0E0A1A', mid: '#3A2A4A', bottom: '#8A5A5A', far: '#241A30', near: '#140E1C', ground: '#08060C'},
  ssj2: {top: '#0A0A14', mid: '#2A2448', bottom: '#6A5A8A', far: '#1A1630', near: '#0E0C1C', ground: '#06050E'},
  fatherson: {top: '#100A1C', mid: '#3A2A5A', bottom: '#A07ABA', far: '#221A38', near: '#140E22', ground: '#08060E'},
  school: {top: '#2A6AC0', mid: '#7AB8E8', bottom: '#E0F0F8', far: '#5A7A9A', near: '#3A5A7A', ground: '#2A3040'},
  unlock: {top: '#1A1040', mid: '#6A4AA0', bottom: '#E0C8F0', far: '#3A2A6A', near: '#22184A', ground: '#100A20'},
  scholar: {top: '#2A1A3A', mid: '#B86A6A', bottom: '#FFD0A0', far: '#5A3A4A', near: '#2E1E28', ground: '#160E14', orb: {x: 830, y: 1080, r: 150, c: '#FFE0A0'}},
  brave: {top: '#0C2A22', mid: '#1F6B4F', bottom: '#8EE0A8', far: '#174A3A', near: '#0C2C22', ground: '#061A13', orb: {x: 830, y: 520, r: 70, c: '#F4FFE0'}},
  beamcannon: {top: '#1A1008', mid: '#5A3A1A', bottom: '#C08A4A', far: '#3A2410', near: '#22160A', ground: '#100A04'},
  rusty: {top: '#1A1C22', mid: '#4A4E58', bottom: '#8A8E98', far: '#2E3038', near: '#1C1E24', ground: '#0E0F12'},
  prince: {top: '#1A0F3A', mid: '#5B2A6E', bottom: '#D9774A', far: '#3A1E4E', near: '#1E0F2E', ground: '#0C0614', orb: {x: 280, y: 1020, r: 150, c: '#FFC46B'}},
  planet: {top: '#1A0608', mid: '#5A1414', bottom: '#C2461E', far: '#3A0C0C', near: '#1E0606', ground: '#0A0303'},
  serve: {top: '#0E0820', mid: '#3B1460', bottom: '#8E3BB0', far: '#24103E', near: '#140824', ground: '#08040F'},
  villain: {top: '#14020A', mid: '#6E0A1E', bottom: '#E0342E', far: '#40061A', near: '#20030C', ground: '#0A0105', orb: {x: 540, y: 820, r: 270, c: '#FF5A3D'}},
  spared: {top: '#05070F', mid: '#14203D', bottom: '#2E4470', far: '#0E1730', near: '#080E1E', ground: '#03060E'},
  namek: {top: '#0C2A22', mid: '#1F6B4F', bottom: '#8EE0A8', far: '#174A3A', near: '#0C2C22', ground: '#061A13', orb: {x: 830, y: 520, r: 70, c: '#F4FFE0'}},
  tears: {top: '#060E0C', mid: '#14302A', bottom: '#2E5A4A', far: '#0F2620', near: '#081612', ground: '#030A08'},
  goal: {top: '#0A1A3A', mid: '#1F4C8A', bottom: '#5FA8E0', far: '#16355E', near: '#0C1E3A', ground: '#050D1C', orb: {x: 800, y: 600, r: 85, c: '#DFF4FF'}},
  transform: {top: '#070A22', mid: '#1C2266', bottom: '#3D5BC0', far: '#141A48', near: '#0A0E2C', ground: '#04061A'},
  family: {top: '#2A1440', mid: '#C2557A', bottom: '#FFB36B', far: '#5A2A55', near: '#2E1530', ground: '#140A18', orb: {x: 540, y: 1150, r: 210, c: '#FFD08A'}},
  cell: {top: '#0A0A14', mid: '#2A2448', bottom: '#6A5A8A', far: '#1A1630', near: '#0E0C1C', ground: '#06050E'},
  rage: {top: '#1A0204', mid: '#7A0A12', bottom: '#FF5A2E', far: '#4A0610', near: '#22030A', ground: '#0C0104'},
  majin: {top: '#0A0214', mid: '#3A0A5A', bottom: '#A030C8', far: '#220838', near: '#12041E', ground: '#07020C'},
  sacrifice: GOLD,
  number1: {...GOLD, orb: {x: 540, y: 760, r: 300, c: '#FFE9A8'}},
  beyond: {top: '#04021A', mid: '#1A0E5A', bottom: '#3A3AB8', far: '#160E40', near: '#0A0828', ground: '#05041A'},
  recap: {top: '#120E30', mid: '#5A2E6E', bottom: '#E08A5A', far: '#3A2048', near: '#1E1028', ground: '#0C0814', orb: {x: 800, y: 1080, r: 130, c: '#FFD08A'}},
  hero: {top: '#1A1E4A', mid: '#E07A4A', bottom: '#FFD27A', far: '#5A3050', near: '#2A1830', ground: '#120A16', orb: {x: 540, y: 1250, r: 240, c: '#FFE6A0'}},
  outro: NIGHT,
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) =>
  `rgb(${hex(a)
    .map((v, i) => Math.round(v + (hex(b)[i] - v) * t))
    .join(',')})`;
const mixPal = (a: Pal, b: Pal, t: number): Pal => ({
  top: mix(a.top, b.top, t),
  mid: mix(a.mid, b.mid, t),
  bottom: mix(a.bottom, b.bottom, t),
  far: mix(a.far, b.far, t),
  near: mix(a.near, b.near, t),
  ground: mix(a.ground, b.ground, t),
  orb: b.orb ?? a.orb,
});

// ---------- Tư thế ----------
/** Góc vai `sh` tính từ thẳng xuống (dương = dang ra ngoài); `el` = khuỷu gập vào trong (rad) */
type ArmPose = {sh: number; el: number};
type Pose = {armL: ArmPose; armR: ArmPose; spread: number; crouch: number; headDrop: number};

// Khoanh tay: 2 cẳng tay chéo nhau thành hình X (một cái hơi chếch lên, một cái hơi chếch xuống)
const CROSSED_L: ArmPose = {sh: 0.32, el: 0.32 + Math.PI / 2 + 0.3};
const CROSSED_R: ArmPose = {sh: 0.32, el: 0.32 + Math.PI / 2 - 0.15};
const RELAXED: ArmPose = {sh: 0.14, el: 0.08};
const POWER: ArmPose = {sh: 0.5, el: 0.15};

function poseFor(fx: Fx, local: number, sinceEvent: number | null, fps: number): Pose {
  const t = local / fps;
  const base: Pose = {armL: CROSSED_L, armR: CROSSED_R, spread: 0, crouch: 0, headDrop: 0};
  switch (fx) {
    case 'grandpa':
      // Vẫy tay chào
      return {...base, armL: RELAXED, armR: {sh: 2.5 + 0.25 * Math.sin(t * 9), el: 0.5}};
    case 'fall':
      return {...base, armL: {sh: 0.5, el: 0.3}, armR: {sh: 0.5, el: 0.3}, spread: 20, headDrop: 0.15};
    case 'dragonballs':
    case 'champion': {
      const up: ArmPose = {sh: 2.6, el: 0.25};
      return fx === 'champion' ? {...base, armL: RELAXED, armR: up} : {...base, armL: up, armR: up, spread: 30};
    }
    case 'training':
      // 2 tay chụm trước ngực (dáng khoanh tay sát hơn), chân dạng rộng
      return {...base, armL: {sh: 0.3, el: 0.3 + Math.PI / 2 + 0.15}, armR: {sh: 0.3, el: 0.3 + Math.PI / 2 + 0.05}, spread: 60, crouch: 0.6};
    case 'brother':
      return {...base, armL: {sh: 0.4, el: 0.4}, armR: {sh: 0.4, el: 0.4}, spread: 20};
    case 'otherworld': {
      const k = (n: number) => Math.max(0, Math.sin(t * 8 + n));
      const punch = (x: number): ArmPose => ({sh: 0.6 + 0.97 * x, el: 1.3 * (1 - x)});
      return {...base, armL: punch(k(0)), armR: punch(k(Math.PI)), spread: 40, crouch: 0.5};
    }
    case 'clash':
    case 'beamcannon':
      return {...base, armL: {sh: 0.5, el: 1.0}, armR: {sh: Math.PI / 2, el: 0}, spread: 60, crouch: 0.5};
    case 'trust':
      return {...base, armL: RELAXED, armR: RELAXED, spread: 15};
    case 'spiritbomb':
      return {...base, armL: {sh: 2.75, el: 0.15}, armR: {sh: 2.75, el: 0.15}, spread: 40, crouch: 0.2};
    case 'planet':
      return {...base, armL: RELAXED, armR: RELAXED};
    case 'study':
      // Cúi viết bài: tay phải đưa qua lại trên vở
      return {...base, armL: {sh: 0.35, el: 1.3}, armR: {sh: 0.35, el: 1.2 + 0.12 * Math.sin(t * 12)}};
    case 'outburst':
    case 'unlock': {
      const after = sinceEvent !== null && sinceEvent >= 0;
      if (!after) return {...base, armL: RELAXED, armR: RELAXED, headDrop: fx === 'outburst' ? 0.35 : 0};
      return fx === 'outburst' ? {...base, armL: {sh: 1.2, el: 0.1}, armR: {sh: 1.2, el: 0.1}, spread: 50, crouch: 0.5} : {...base, armL: POWER, armR: POWER, spread: 40, crouch: 0.3};
    }
    case 'wild':
      return {...base, spread: 30};
    case 'mentor':
    case 'rusty':
      return {...base, armL: RELAXED, armR: RELAXED, spread: fx === 'rusty' ? 10 : 0, crouch: fx === 'rusty' ? 0.2 : 0, headDrop: 0.35};
    case 'ssj2': {
      const after = sinceEvent !== null && sinceEvent >= 0;
      const arm: ArmPose = after ? {sh: 0.9, el: 0.1} : {sh: 0.45, el: 0.5};
      return {...base, armL: arm, armR: arm, spread: after ? 50 : 35, crouch: after ? 0.2 : 1};
    }
    case 'fatherson':
      return {...base, armL: {sh: 0.5, el: 1.0}, armR: {sh: Math.PI / 2, el: 0}, spread: 60, crouch: 0.5};
    case 'school':
      return {...base, armL: RELAXED, armR: {sh: 2.85, el: 0.25}, spread: 30};
    case 'scholar':
      return {...base, armL: RELAXED, armR: RELAXED, spread: 10};
    case 'serve': {
      // Đấm sang hai bên luân phiên
      const k = (n: number) => Math.max(0, Math.sin(t * 8 + n));
      const punch = (x: number): ArmPose => ({sh: 0.6 + 0.97 * x, el: 1.3 * (1 - x)});
      return {...base, armL: punch(k(0)), armR: punch(k(Math.PI)), spread: 40, crouch: 0.6};
    }
    case 'villain':
      return {...base, armL: POWER, armR: POWER, spread: 30, crouch: 0.3};
    case 'spared':
      return {...base, armL: RELAXED, armR: RELAXED, headDrop: interpolate(local, [0, 20], [0, 1], clamp)};
    case 'namek': {
      // Dồn sức → trúng đòn: gục xuống
      const hit = interpolate(sinceEvent ?? -1, [0, 10], [0, 1], clamp);
      if (hit === 0) return {...base, armL: POWER, armR: POWER, spread: 40, crouch: 0.4};
      return {...base, armL: RELAXED, armR: RELAXED, spread: 30, crouch: 0.4 + 0.6 * hit, headDrop: hit};
    }
    case 'tears':
      return {...base, armL: RELAXED, armR: RELAXED, headDrop: 0.35};
    case 'brave':
    case 'rage': {
      // Bắn chưởng liên tục hai bên, nhanh hơn cảnh tập đấm
      const k = (n: number) => Math.max(0, Math.sin(t * 14 + n));
      const shot = (x: number): ArmPose => ({sh: 1.0 + 0.5 * x, el: 0.6 * (1 - x)});
      return {...base, armL: shot(k(0)), armR: shot(k(Math.PI)), spread: 50, crouch: 0.5};
    }
    case 'majin':
      return {...base, armL: POWER, armR: POWER, spread: 35, crouch: 0.25};
    case 'beyond':
      return {...base, armL: {sh: 0.9, el: 0.1}, armR: {sh: 0.9, el: 0.1}, spread: 50, crouch: 0.2};
    case 'goal':
      return {...base, armL: RELAXED, armR: {sh: interpolate(local, [0, 10], [0.2, 2.85], clamp), el: 0.25}};
    case 'transform': {
      const after = sinceEvent !== null && sinceEvent >= 0;
      const arm: ArmPose = after ? {sh: 0.9, el: 0.1} : {sh: 0.45, el: 0.5};
      return {...base, armL: arm, armR: arm, spread: after ? 50 : 35, crouch: after ? 0.2 : 1};
    }
    case 'sacrifice':
      return {...base, armL: {sh: 1.1, el: 0.05}, armR: {sh: 1.1, el: 0.05}, spread: 55, crouch: 0.5};
    default:
      return base;
  }
}

// ---------- Nhân vật ----------
// Tranh 2D kiểu anime: mảng màu phẳng + viền mực đậm + viền sáng bên ngoài (filter). Chỉ gợi dáng nhân vật
// (tóc dựng, giáp trắng vai vàng, bộ đồ xanh), không đồ lại hình gốc.
const INK = '#16121E';
const OUTLINE = 10;
const SHOULDER_Y = -635;
const UPPER = 150;
const FORE = 140;
const HEAD = 1.45;

/** Đoạn tay/chân: vẽ nét mực dày trước rồi nét màu mỏng hơn đè lên → có viền */
const Limb: React.FC<{x1: number; y1: number; x2: number; y2: number; w: number; c: string}> = ({x1, y1, x2, y2, w, c}) => (
  <>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + OUTLINE * 2} strokeLinecap="round" />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />
  </>
);

const Arm: React.FC<{side: 1 | -1; a: ArmPose; dy: number; look: Look}> = ({side, a, dy, look}) => {
  const sx = side * 140;
  const sy = SHOULDER_Y + dy;
  const ex = sx + side * Math.sin(a.sh) * UPPER;
  const ey = sy + Math.cos(a.sh) * UPPER;
  const f = a.sh - a.el;
  // Tay phải khoanh thấp hơn 1 chút để 2 cẳng tay không trùng khít
  const hx = ex + side * Math.sin(f) * FORE;
  const hy = ey + Math.cos(f) * FORE + (side === 1 ? 10 : 0);
  if (look.outfit === 'gi') {
    // Võ phục không tay: cả cánh tay là da, có băng cổ tay ở 1/3 cuối cẳng tay
    const bx = ex + (hx - ex) * 0.62;
    const by = ey + (hy - ey) * 0.62;
    return (
      <g>
        <Limb x1={sx} y1={sy} x2={ex} y2={ey} w={72} c={look.skin} />
        <Limb x1={ex} y1={ey} x2={hx} y2={hy} w={62} c={look.skin} />
        <Limb x1={bx} y1={by} x2={hx + (bx - hx) * 0.25} y2={hy + (by - hy) * 0.25} w={66} c={look.accent} />
        <circle cx={hx} cy={hy} r={38} fill={look.skin} stroke={INK} strokeWidth={OUTLINE} />
      </g>
    );
  }
  return (
    <g>
      <Limb x1={sx} y1={sy} x2={ex} y2={ey} w={70} c={look.suit} />
      {/* Găng tay trắng dài tới cẳng tay */}
      <Limb x1={ex} y1={ey} x2={hx} y2={hy} w={64} c={look.glove} />
      <circle cx={hx} cy={hy} r={40} fill={look.glove} stroke={INK} strokeWidth={OUTLINE} />
    </g>
  );
};

const Leg: React.FC<{side: 1 | -1; spread: number; crouch: number; look: Look}> = ({side, spread, crouch, look}) => {
  const hip = {x: side * 58, y: -440 + crouch * 60};
  const foot = {x: side * (68 + spread), y: 0};
  const knee = {x: (hip.x + foot.x) / 2 + side * (12 + crouch * 40), y: (hip.y + foot.y) / 2};
  const gi = look.outfit === 'gi';
  return (
    <g>
      <Limb x1={hip.x} y1={hip.y} x2={knee.x} y2={knee.y} w={gi ? 104 : 92} c={look.suit} />
      <Limb x1={knee.x} y1={knee.y} x2={foot.x} y2={-110} w={gi ? 88 : 76} c={look.suit} />
      {/* Ủng loe ở đáy: giáp = ủng trắng mũi vàng; võ phục = ủng xanh đế sẫm */}
      <path d={`M${foot.x - 44},-170 L${foot.x + 44},-170 L${foot.x + 54},-8 L${foot.x + 56},0 L${foot.x - 56},0 L${foot.x - 54},-8 Z`} fill={gi ? look.accent : look.glove} stroke={INK} strokeWidth={OUTLINE} strokeLinejoin="round" />
      <path d={`M${foot.x - 55},-40 L${foot.x + 55},-40 L${foot.x + 56},0 L${foot.x - 56},0 Z`} fill={gi ? '#1A2550' : look.accent} stroke={INK} strokeWidth={OUTLINE} strokeLinejoin="round" />
    </g>
  );
};

// Tóc dựng ngược như ngọn lửa + chóp nhọn giữa trán — toạ độ tính từ tâm đầu (cũng là tóc mọi dạng biến hình vàng)
const HAIR =
  'M-58,6 L-74,-40 L-112,-70 L-76,-92 L-98,-160 L-54,-142 L-50,-226 L-18,-170 L0,-262 L18,-170 L50,-226 L54,-142 L98,-160 L76,-92 L112,-70 L74,-40 L58,6 L48,-28 L22,-34 L0,-12 L-22,-34 L-48,-28 Z';
// Tóc tua tủa toả ra 2 bên + mái lởm chởm rủ xuống trán
const HAIR_SPIKY =
  'M-60,4 L-128,-14 L-84,-48 L-150,-92 L-84,-104 L-116,-176 L-42,-134 L-30,-216 L10,-144 L52,-206 L62,-124 L128,-156 L94,-84 L150,-62 L74,-30 L60,4 L46,-14 L30,-2 L16,-28 L0,-6 L-16,-30 L-30,-4 L-44,-16 Z';
// Khăn quấn đầu tròn cao, có nếp gấp ngang
const TURBAN = 'M-66,0 Q-76,-98 0,-114 Q76,-98 66,0 Q0,-26 -66,0 Z';
// Vệt sáng trên tóc
const HAIR_SHINE = 'M-30,-60 L-20,-150 L-8,-70 Z M24,-80 L40,-170 L44,-90 Z';

/**
 * Chi tiết riêng từng cảnh trên nhân vật: màu + kiểu tóc dạng 2, nước mắt (0–1 = vệt dài dần), dấu M trên trán,
 * hào quang thiên thần trên đầu, mặt hốt hoảng, cỡ đầu (trẻ con đầu to hơn).
 */
type FigureExtra = {hair?: string; hairStyle?: 'flame' | 'spiky' | 'turban'; tears?: number; mark?: boolean; halo?: boolean; shock?: boolean; headScale?: number; angry?: boolean; glasses?: boolean};

const Figure: React.FC<{pose: Pose; superMode: boolean; look: Look; glowId: string; hairGlowId: string; extra?: FigureExtra}> = ({pose, superMode, look, glowId, hairGlowId, extra = {}}) => {
  const dy = pose.crouch * 60;
  const hs = extra.headScale ?? HEAD;
  // Đầu to kiểu chibi anime: phóng `hs` lần, đặt sao cho cằm vẫn chạm cổ
  const head = {x: 0, y: -712 - 66 * hs + dy + pose.headDrop * 26};
  const hair = extra.hair ?? (superMode ? look.superHair : look.hair);
  // Dạng biến hình vàng luôn dựng ngược; dạng thường theo kiểu tóc của nhân vật
  const style = extra.hairStyle ?? (look.hairStyle === 'turban' ? 'turban' : superMode ? 'flame' : (look.hairStyle ?? 'flame'));
  const hairPath = style === 'spiky' ? HAIR_SPIKY : style === 'turban' ? TURBAN : HAIR;
  const brow = look.brow ?? hair;
  const glowHair = superMode || extra.hair !== undefined;
  const iris = superMode ? look.superEye : look.eye;
  // Giận dữ: mắt xếch + há miệng hét, kể cả nhân vật hiền
  const smile = look.expression === 'smile' && !extra.angry;
  const gi = look.outfit === 'gi';
  const stroke = {stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: 'round' as const};
  const mouth =
    pose.headDrop >= 0.3 ? (
      <path d="M-16,44 Q3,34 20,44" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : extra.shock || extra.angry ? (
      <ellipse cx={2} cy={44} rx={10} ry={13} fill="#7A2A2A" stroke={INK} strokeWidth={4} />
    ) : smile ? (
      <path d="M-22,32 Q2,58 26,32 Q2,42 -22,32 Z" fill="#7A2A2A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ) : (
      <path d="M-14,40 Q6,44 22,34" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    );
  return (
    <g filter={`url(#${glowId})`}>
      {look.cape ? <path d={`M-150,${-660 + dy} L150,${-660 + dy} L240,-10 L-240,-10 Z`} fill={look.cape} {...stroke} /> : null}
      <Leg side={-1} spread={pose.spread} crouch={pose.crouch} look={look} />
      <Leg side={1} spread={pose.spread} crouch={pose.crouch} look={look} />
      <g transform={`translate(0,${dy})`}>
        {gi ? (
          <>
            {/* Võ phục: thân áo cam, áo lót xanh cổ chữ V, đai xanh thắt nút bên hông */}
            <path d="M-110,-430 L110,-430 L140,-600 L150,-650 L40,-682 L-40,-682 L-150,-650 L-140,-600 Z" fill={look.suit} {...stroke} />
            <rect x={-36} y={-712} width={72} height={60} fill={look.skin} {...stroke} />
            <path d="M-56,-680 L56,-680 L0,-570 Z" fill={look.armor} {...stroke} />
            <path d="M-56,-680 L0,-570 L40,-470 M56,-680 L0,-570" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <rect x={-114} y={-476} width={228} height={46} rx={10} fill={look.accent} {...stroke} />
            <path d={`M70,-440 L92,-372 L118,-380 L98,-444 Z`} fill={look.accent} {...stroke} />
          </>
        ) : (
          <>
            {/* Thân chữ V (bộ đồ xanh) + giáp ngực trắng + vạt hông vàng */}
            <path d="M-100,-430 L100,-430 L135,-600 L150,-650 L40,-682 L-40,-682 L-150,-650 L-135,-600 Z" fill={look.suit} {...stroke} />
            <rect x={-36} y={-712} width={72} height={60} fill={look.skin} {...stroke} />
            <path d="M-128,-648 L128,-648 L120,-560 L80,-520 L-80,-520 L-120,-560 Z" fill={look.armor} {...stroke} />
            <path d="M-80,-520 L80,-520 L96,-470 L-96,-470 Z" fill={look.armor} {...stroke} />
            <path d="M-100,-452 L-10,-452 L-20,-372 L-92,-380 Z" fill={look.accent} {...stroke} />
            <path d="M100,-452 L10,-452 L20,-372 L92,-380 Z" fill={look.accent} {...stroke} />
            {/* Đệm vai giáp vàng nhô lên */}
            <path d="M100,-690 L205,-676 L210,-626 L118,-618 Z" fill={look.accent} {...stroke} />
            <path d="M-100,-690 L-205,-676 L-210,-626 L-118,-618 Z" fill={look.accent} {...stroke} />
          </>
        )}
      </g>
      <Arm side={-1} a={pose.armL} dy={dy} look={look} />
      <Arm side={1} a={pose.armR} dy={dy} look={look} />
      {look.cape
        ? [-1, 1].map((sd) => (
            <path key={sd} transform={`translate(0,${dy}) scale(${sd},1)`} d="M-60,-700 L-200,-700 L-230,-610 L-120,-600 Z" fill={look.cape} {...stroke} />
          ))
        : null}
      <g transform={`translate(${head.x},${head.y}) scale(${hs})`}>
        <ellipse cx={0} cy={4} rx={58} ry={68} fill={look.skin} {...stroke} strokeWidth={OUTLINE / hs} />
        {/* Tai: tròn hoặc nhọn vểnh lên */}
        {look.ears === 'pointed'
          ? [-1, 1].map((sd) => <path key={sd} transform={`scale(${sd},1)`} d="M-52,-8 L-104,-46 L-56,30 Z" fill={look.skin} {...stroke} strokeWidth={6} />)
          : [-1, 1].map((sd) => <ellipse key={sd} cx={sd * 60} cy={8} rx={12} ry={18} fill={look.skin} {...stroke} />)}
        <g opacity={1 - 0.6 * pose.headDrop}>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`scale(${sd},1)`}>
              {smile && !superMode ? (
                <>
                  {/* Mắt to tròn hiền + lông mày cong */}
                  <path d="M-44,0 Q-28,-12 -12,0 L-14,16 Q-28,22 -42,14 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <circle cx={-27} cy={8} r={8} fill={iris} />
                  <path d="M-48,-18 Q-30,-30 -10,-18" fill="none" stroke={brow} strokeWidth={6} strokeLinecap="round" />
                </>
              ) : (
                <>
                  {/* Mắt xếch: lòng trắng + tròng + lông mày đậm chéo xuống giữa */}
                  <path d="M-44,0 L-12,6 L-14,16 L-40,12 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <circle cx={-24} cy={10} r={6} fill={iris} />
                  <path d="M-50,-16 L-8,-2 L-10,-12 L-46,-28 Z" fill={brow} stroke={INK} strokeWidth={3} />
                </>
              )}
            </g>
          ))}
          {/* Miệng: nhếch mép / cười / mím khi cúi đầu / há khi hốt hoảng */}
          {mouth}
        </g>
        <g transform={`scale(1,${1 - 0.08 * pose.headDrop})`} filter={glowHair ? `url(#${hairGlowId})` : undefined}>
          <path d={hairPath} fill={hair} {...stroke} />
          {style === 'turban' && extra.hair !== undefined ? null : style === 'turban' ? (
            <path d="M-62,-30 Q0,-58 62,-30 M-50,-70 Q0,-92 50,-70" fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
          ) : (
            <path d={HAIR_SHINE} fill="#FFFFFF" opacity={glowHair ? 0.55 : 0.18} />
          )}
        </g>
        {extra.tears ? <Tears k={extra.tears} /> : null}
        {extra.glasses ? (
          <g fill="none" stroke={INK} strokeWidth={5}>
            <circle cx={-27} cy={8} r={20} />
            <circle cx={27} cy={8} r={20} />
            <path d="M-7,6 Q0,0 7,6 M-47,6 L-60,2 M47,6 L60,2" />
          </g>
        ) : null}
        {extra.mark ? <path d="M-13,-14 L-13,-38 L0,-26 L13,-38 L13,-14" fill="none" stroke="#FF2A3A" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" filter={`url(#${hairGlowId})`} /> : null}
        {extra.halo ? <ellipse cx={0} cy={-300} rx={66} ry={16} fill="none" stroke="#FFE680" strokeWidth={10} filter={`url(#${hairGlowId})`} /> : null}
      </g>
    </g>
  );
};

/** Vệt nước mắt chảy dài từ 2 mắt + 1 giọt rơi lặp lại (toạ độ trong đầu nhân vật) */
const Tears: React.FC<{k: number}> = ({k}) => (
  <g>
    {[-1, 1].map((sd) => {
      const len = 8 + 46 * Math.min(1, k * 1.5);
      const drop = (k * 2.2) % 1;
      return (
        <g key={sd} transform={`scale(${sd},1)`}>
          <path d={`M-26,16 Q-30,${16 + len / 2} -28,${16 + len}`} fill="none" stroke="#9FEFFF" strokeWidth={7} strokeLinecap="round" opacity={0.95} />
          <ellipse cx={-28} cy={16 + len + 60 * drop} rx={5} ry={8} fill="#9FEFFF" opacity={1 - drop} />
        </g>
      );
    })}
  </g>
);

/**
 * Bóng đối thủ to lớn đứng sau (cảnh `cell`): dáng người chung chung có mào gai, mắt hồng phát sáng.
 * Toạ độ thế giới, đứng lệch trái phía sau nhân vật chính.
 */
const LoomingRival: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(200,1290) scale(1.05)">
    <g fill="#0A0812" stroke="#B070FF" strokeWidth={3} strokeLinejoin="round" opacity={0.96}>
      <path d="M-40,0 L-60,-360 L-130,-520 L-120,-640 L-60,-700 L60,-700 L120,-640 L130,-520 L60,-360 L40,0 Z" />
      <path d="M-120,-630 L-190,-420 L-170,-300 L-130,-470 Z M120,-630 L190,-420 L170,-300 L130,-470 Z" />
      <path d="M-50,-700 L-60,-790 L-90,-870 L-30,-800 L0,-900 L30,-800 L90,-870 L60,-790 L50,-700 Z" />
    </g>
    <g fill="#FF5AD0" opacity={0.75 + 0.25 * Math.sin(t * 5)}>
      <path d="M-34,-770 L-8,-760 L-12,-750 L-32,-756 Z" />
      <path d="M34,-770 L8,-760 L12,-750 L32,-756 Z" />
    </g>
  </g>
);

/** Loạt chưởng vàng bắn ra 2 bên rồi bay lên (cảnh `rage`, toạ độ trong nhân vật) */
const Barrage: React.FC<{frame: number}> = ({frame}) => {
  const balls = useMemo(() => {
    const r = rng(53);
    return Array.from({length: 26}, (_, i) => ({side: i % 2 ? 1 : -1, a: 0.25 + 0.9 * r(), ph: r(), s: 22 + 26 * r()}));
  }, []);
  return (
    <g>
      {balls.map((b, i) => {
        const k = (b.ph + frame / 24) % 1;
        const d = 260 + 1100 * k;
        const x = b.side * (260 + Math.cos(b.a) * d);
        const y = -600 - Math.sin(b.a) * d;
        return (
          <g key={i} opacity={1 - k * 0.6}>
            <circle cx={x} cy={y} r={b.s * 1.8} fill="#FFD23F" opacity={0.35} />
            <circle cx={x} cy={y} r={b.s} fill="#FFF3B0" />
          </g>
        );
      })}
    </g>
  );
};

/** Tia sét quanh nhân vật (cảnh `majin`), đổi hình mỗi 3 khung */
const Lightning: React.FC<{frame: number}> = ({frame}) => {
  const r = rng(700 + Math.floor(frame / 3));
  const bolts = Array.from({length: 5}, () => {
    let x = (r() - 0.5) * 560;
    let y = -1050 + r() * 200;
    let d = `M${x.toFixed(0)},${y.toFixed(0)}`;
    for (let i = 0; i < 7; i++) {
      x += (r() - 0.5) * 120;
      y += 70 + r() * 60;
      d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
    }
    return d;
  });
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {bolts.map((d, i) => (
        <g key={i} opacity={r() < 0.6 ? 1 : 0}>
          <path d={d} stroke="#E07AFF" strokeWidth={14} opacity={0.35} />
          <path d={d} stroke="#FFFFFF" strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Người phụ nữ tóc ngắn + đứa bé (cảnh gia đình) — dáng chung chung, cùng nét vẽ */
const Family: React.FC = () => {
  const stroke = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const};
  const face = (r: number) => (
    <>
      <circle cx={-r * 0.35} cy={4} r={5} fill={INK} />
      <circle cx={r * 0.35} cy={4} r={5} fill={INK} />
      <path d={`M${-r * 0.25},${r * 0.45} Q0,${r * 0.6} ${r * 0.25},${r * 0.45}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </>
  );
  return (
    <g>
      <g transform="translate(310,0)">
        <Limb x1={-24} y1={-330} x2={-30} y2={-20} w={34} c="#F2C9A4" />
        <Limb x1={24} y1={-330} x2={30} y2={-20} w={34} c="#F2C9A4" />
        <path d="M-74,-320 L74,-320 L50,-600 L-50,-600 Z" fill="#E8577A" {...stroke} />
        <Limb x1={-50} y1={-585} x2={-84} y2={-420} w={30} c="#F2C9A4" />
        <Limb x1={50} y1={-585} x2={66} y2={-440} w={30} c="#F2C9A4" />
        <g transform="translate(0,-662)">
          <ellipse cx={0} cy={0} rx={50} ry={58} fill="#F2C9A4" {...stroke} />
          <path d="M-62,14 Q-70,-72 0,-74 Q70,-72 62,14 L50,30 L46,-20 Q0,-44 -46,-20 L-50,30 Z" fill="#3FB8C6" {...stroke} />
          {face(50)}
        </g>
      </g>
      <g transform="translate(190,0)">
        <Limb x1={-16} y1={-200} x2={-20} y2={-14} w={26} c="#3B4FA8" />
        <Limb x1={16} y1={-200} x2={20} y2={-14} w={26} c="#3B4FA8" />
        <path d="M-46,-190 L46,-190 L38,-360 L-38,-360 Z" fill="#2E3A6E" {...stroke} />
        <Limb x1={-38} y1={-345} x2={-54} y2={-250} w={22} c="#F2C9A4" />
        <g transform="translate(0,-408)">
          <ellipse cx={0} cy={0} rx={40} ry={44} fill="#F2C9A4" {...stroke} />
          <path d="M-46,10 L-44,-40 L-12,-56 L26,-52 L48,-24 L46,10 L34,-12 L-34,-12 Z" fill="#B49AE0" {...stroke} />
          {face(40)}
        </g>
      </g>
    </g>
  );
};

// ---------- Hào quang, hạt, hiệu ứng ----------
function auraPath(t: number, rx: number, ry: number, amp: number, seed: number): string {
  const pts: string[] = [];
  const n = 56;
  for (let i = 0; i < n; i++) {
    const phi = (i / n) * Math.PI * 2;
    const up = Math.max(0, -Math.sin(phi)); // nửa trên (y âm) có lưỡi lửa
    const flick = 0.5 + 0.5 * Math.sin(phi * 9 + t * 15 + seed) * Math.sin(phi * 5 - t * 11 + seed * 2);
    const spike = i % 2 === 0 ? 1 : 0.55;
    const r = 1 + amp * up * up * flick * spike + 0.04 * Math.sin(t * 9 + i);
    pts.push(`${(Math.cos(phi) * rx * r).toFixed(1)},${(Math.sin(phi) * ry * r).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

const Aura: React.FC<{color: string; strength: number; t: number; blurId: string}> = ({color, strength, t, blurId}) =>
  strength <= 0.01 ? null : (
    <g transform="translate(0,-500)" filter={`url(#${blurId})`}>
      <path d={auraPath(t, 300, 560, 0.55, 0)} fill={color} opacity={0.28 * strength} />
      <path d={auraPath(t * 1.3, 230, 480, 0.45, 2)} fill={color} opacity={0.45 * strength} />
      <path d={auraPath(t * 1.7, 170, 420, 0.35, 4)} fill="#FFFFFF" opacity={0.22 * strength} />
    </g>
  );

const Sparks: React.FC<{color: string; strength: number; frame: number; speed: number}> = ({color, strength, frame, speed}) => {
  const bits = useMemo(() => {
    const r = rng(17);
    return Array.from({length: 40}, () => ({x: -320 + 640 * r(), ph: r(), w: 4 + 6 * r(), h: 26 + 50 * r()}));
  }, []);
  if (strength <= 0.01) return null;
  return (
    <g>
      {bits.map((b, i) => {
        const k = (b.ph + (frame / 30) * 0.5 * speed) % 1;
        return <rect key={i} x={b.x} y={-60 - 1100 * k} width={b.w} height={b.h} rx={b.w / 2} fill={color} opacity={strength * Math.sin(Math.PI * k)} />;
      })}
    </g>
  );
};

/** Dãy núi răng cưa, cố định theo seed */
function ridge(seed: number, base: number, height: number, step: number): string {
  const r = rng(seed);
  let d = `M-400,${H + 200} L-400,${base}`;
  for (let x = -400; x <= W + 400; x += step) d += ` L${x},${base - height * (0.35 + 0.65 * r())}`;
  return `${d} L${W + 400},${H + 200} Z`;
}

const Planet: React.FC<{boom: number; t: number}> = ({boom, t}) => {
  const bits = useMemo(() => {
    const r = rng(31);
    return Array.from({length: 28}, () => ({a: r() * Math.PI * 2, d: 0.6 + r(), s: 14 + 34 * r(), rot: r() * 360}));
  }, []);
  const cx = 780;
  const cy = 560;
  const R = 170;
  return (
    <g>
      {boom < 0.15 ? (
        <g opacity={1 - boom / 0.15}>
          <circle cx={cx} cy={cy} r={R} fill="#B5402A" />
          <path d={`M${cx - R},${cy - 30} Q${cx},${cy - 70} ${cx + R},${cy - 10} L${cx + R},${cy + 20} Q${cx},${cy - 30} ${cx - R},${cy + 10} Z`} fill="#D9683A" opacity={0.7} />
          <path d={`M${cx - R + 20},${cy + 70} Q${cx},${cy + 40} ${cx + R - 10},${cy + 80}`} stroke="#8A2A1C" strokeWidth={22} fill="none" opacity={0.8} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#FFB38A" strokeWidth={6} opacity={0.6} />
        </g>
      ) : null}
      {boom > 0 ? (
        <>
          <circle cx={cx} cy={cy} r={R * (0.6 + 3.2 * boom)} fill="none" stroke="#FFD1A0" strokeWidth={30 * (1 - boom)} opacity={1 - boom} />
          <circle cx={cx} cy={cy} r={R * (1 + 0.6 * boom)} fill="#FFE2B8" opacity={Math.max(0, 1 - boom * 1.6)} />
          {bits.map((b, i) => {
            const d = R * (0.4 + 4.5 * boom * b.d);
            return (
              <rect
                key={i}
                x={cx + Math.cos(b.a) * d - b.s / 2}
                y={cy + Math.sin(b.a) * d - b.s / 2}
                width={b.s}
                height={b.s * 0.7}
                fill={i % 3 ? '#C2461E' : '#FF8A3D'}
                opacity={1 - boom * 0.8}
                transform={`rotate(${b.rot + boom * 400 + t * 20}, ${cx + Math.cos(b.a) * d}, ${cy + Math.sin(b.a) * d})`}
              />
            );
          })}
        </>
      ) : null}
    </g>
  );
};

const Rain: React.FC<{frame: number}> = ({frame}) => {
  const drops = useMemo(() => {
    const r = rng(41);
    return Array.from({length: 90}, () => ({x: r() * (W + 300), ph: r(), l: 40 + 50 * r()}));
  }, []);
  return (
    <g stroke="#9DB4E6" strokeWidth={3} opacity={0.35}>
      {drops.map((d, i) => {
        const y = ((d.ph + frame * 0.035) % 1) * (H + 200) - 100;
        const x = d.x - y * 0.18;
        return <line key={i} x1={x} y1={y} x2={x - d.l * 0.18} y2={y + d.l} />;
      })}
    </g>
  );
};

/** Tia tốc độ toả từ tâm (lúc biến hình) */
const SpeedLines: React.FC<{frame: number; strength: number}> = ({frame, strength}) => {
  const r = rng(1000 + (frame % 6));
  const lines = Array.from({length: 46}, (_, i) => ({a: (i / 46) * Math.PI * 2 + r() * 0.1, w: 2 + 8 * r(), on: r() < 0.7}));
  return (
    <g opacity={strength}>
      {lines
        .filter((l) => l.on)
        .map((l, i) => (
          <line key={i} x1={540 + Math.cos(l.a) * 460} y1={880 + Math.sin(l.a) * 460} x2={540 + Math.cos(l.a) * 1500} y2={880 + Math.sin(l.a) * 1500} stroke="#FFFFFF" strokeWidth={l.w} opacity={0.35} />
        ))}
    </g>
  );
};

const Stars: React.FC<{frame: number; opacity: number}> = ({frame, opacity}) => {
  const stars = useMemo(() => {
    const r = rng(9);
    return Array.from({length: 90}, () => ({x: W * r(), y: 80 + 900 * r(), s: 1.5 + 3 * r(), ph: r() * 6.28}));
  }, []);
  if (opacity <= 0) return null;
  return (
    <g fill="#FFFFFF">
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={opacity * (0.35 + 0.35 * Math.sin(frame / 20 + s.ph))} />
      ))}
    </g>
  );
};

// ---------- Máy quay ----------
/**
 * Zoom `z0→z1` trong cảnh, chân nhân vật đặt ở `feet` (y trên màn hình). Nhân vật cao ~1010×z px tính cả tóc,
 * mặt ở ~687×z px trên chân. Chọn `feet` để đỉnh tóc nằm dưới nhãn cảnh (y≈290), và dưới thẻ chữ (y≈500–560)
 * ở các cảnh có thẻ; chân lấp sau khung phụ đề cũng được.
 */
const CAM: Record<Fx, {z0: number; z1: number; feet: number}> = {
  intro: {z0: 0.96, z1: 1.02, feet: 1600},
  baby: {z0: 1.0, z1: 1.06, feet: 1330},
  grandpa: {z0: 1.25, z1: 1.32, feet: 1500},
  fall: {z0: 1.6, z1: 1.7, feet: 1560},
  dragonballs: {z0: 1.1, z1: 1.2, feet: 1480},
  training: {z0: 1.4, z1: 1.5, feet: 1560},
  champion: {z0: 0.95, z1: 1.0, feet: 1540},
  brother: {z0: 1.2, z1: 1.28, feet: 1740},
  otherworld: {z0: 1.0, z1: 1.08, feet: 1560},
  clash: {z0: 0.95, z1: 1.0, feet: 1520},
  trust: {z0: 0.92, z1: 0.98, feet: 1560},
  spiritbomb: {z0: 0.78, z1: 0.84, feet: 1700},
  study: {z0: 1.3, z1: 1.38, feet: 1560},
  outburst: {z0: 1.35, z1: 1.5, feet: 1600},
  wild: {z0: 1.2, z1: 1.28, feet: 1520},
  mentor: {z0: 1.0, z1: 1.06, feet: 1500},
  ssj2: {z0: 1.1, z1: 1.3, feet: 1600},
  fatherson: {z0: 0.9, z1: 0.96, feet: 1560},
  school: {z0: 1.0, z1: 1.06, feet: 1560},
  unlock: {z0: 1.0, z1: 1.15, feet: 1560},
  scholar: {z0: 1.0, z1: 1.04, feet: 1620},
  brave: {z0: 1.4, z1: 1.5, feet: 1580},
  beamcannon: {z0: 0.95, z1: 1.0, feet: 1540},
  rusty: {z0: 1.1, z1: 1.18, feet: 1640},
  prince: {z0: 1.5, z1: 1.6, feet: 1920},
  planet: {z0: 0.86, z1: 0.9, feet: 1330},
  serve: {z0: 1.0, z1: 1.05, feet: 1400},
  villain: {z0: 1.35, z1: 1.45, feet: 1780},
  spared: {z0: 1.2, z1: 1.25, feet: 1780},
  namek: {z0: 1.0, z1: 1.1, feet: 1540},
  tears: {z0: 1.5, z1: 1.6, feet: 1920},
  goal: {z0: 0.95, z1: 1.0, feet: 1520},
  transform: {z0: 1.0, z1: 1.2, feet: 1520},
  family: {z0: 0.9, z1: 0.92, feet: 1440},
  cell: {z0: 0.92, z1: 0.98, feet: 1540},
  rage: {z0: 1.1, z1: 1.22, feet: 1650},
  majin: {z0: 1.3, z1: 1.42, feet: 1760},
  sacrifice: {z0: 1.2, z1: 1.32, feet: 1640},
  number1: {z0: 1.05, z1: 1.1, feet: 1680},
  beyond: {z0: 1.0, z1: 1.15, feet: 1560},
  recap: {z0: 0.8, z1: 0.84, feet: 1560},
  hero: {z0: 1.1, z1: 1.0, feet: 1430},
  outro: {z0: 0.98, z1: 1.0, feet: 1520},
};

/** Vị trí ngang của nhân vật nếu không đứng giữa: lệch trái để chừa chỗ cho luồng chưởng / người đứng cạnh */
const FIG_X: Partial<Record<Fx, number>> = {clash: 300, trust: 420, mentor: 360, fatherson: 420, wild: 480, beamcannon: 300};

const RIM: Record<Fx, string> = {
  intro: '#8FB4FF',
  baby: '#B0A0FF',
  grandpa: '#FFE8A0',
  fall: '#FFFFFF',
  dragonballs: '#FFC870',
  training: '#BFE8FF',
  champion: '#FFE8A0',
  brother: '#FF6A4A',
  otherworld: '#FFF0C0',
  clash: '#9FD8FF',
  trust: '#FFE38A',
  spiritbomb: '#BFE8FF',
  study: '#FFD8A0',
  outburst: '#FF6A4A',
  wild: '#CFE0FF',
  mentor: '#C9A0FF',
  ssj2: '#FFE38A',
  fatherson: '#C9B0FF',
  school: '#FFFFFF',
  unlock: '#FFFFFF',
  scholar: '#FFD0A0',
  rusty: '#B0B4C0',
  beamcannon: '#FFD08A',
  brave: '#9FF0C0',
  prince: '#FFB36B',
  planet: '#FF8A5A',
  serve: '#D08CFF',
  villain: '#FF5A4A',
  spared: '#7F9CD8',
  namek: '#9FF0C0',
  tears: '#7FC8B0',
  goal: '#9FD8FF',
  transform: '#9FC4FF',
  family: '#FFC48A',
  cell: '#C9A0FF',
  rage: '#FF8A5A',
  majin: '#E07AFF',
  sacrifice: '#FFE9A8',
  number1: '#FFE38A',
  beyond: '#8FE4FF',
  recap: '#FFE0A0',
  hero: '#FFE0A0',
  outro: '#8FB4FF',
};

export const Scene2D: React.FC<{state: SceneState; look: Look; frame: number; fps: number}> = ({state, look: reelLook, frame, fps}) => {
  const {fx, local, p, sinceEvent, superMode, scene} = state;
  const look: Look = {...reelLook, ...scene?.look};
  const t = frame / fps;
  const ev = sinceEvent ?? -1;
  const after = sinceEvent !== null && sinceEvent >= 0;

  // Biến hình: trời chuyển dần sang vàng trong ~20 khung sau sự kiện
  const goldT = fx === 'transform' || fx === 'ssj2' ? interpolate(ev, [0, 20], [0, 1], clamp) : 0;
  const pal = goldT > 0 ? mixPal(PAL[fx], GOLD, goldT) : PAL[fx];
  const rim = fx === 'beyond' || fx === 'majin' ? RIM[fx] : superMode ? '#FFE38A' : RIM[fx];
  const pose = poseFor(fx, local, sinceEvent, fps);

  const burst = (from: number, len: number) => (ev >= from && ev < from + len ? 1 - (ev - from) / len : 0);
  const shakeBy: Partial<Record<Fx, number>> = {
    transform: after ? 6 + 26 * burst(0, 24) : 9,
    sacrifice: after ? 30 * burst(0, 30) : 10,
    villain: 4,
    planet: 22 * burst(0, 20),
    namek: after ? 28 * burst(0, 18) : 6,
    rage: 9 + 16 * burst(0, 16),
    majin: 3,
    beyond: 4,
    baby: 30 * burst(0, 22),
    training: after ? 18 * burst(0, 22) : 2,
    clash: 7,
    brother: 2,
    spiritbomb: after ? 26 * burst(0, 24) : 3,
    outburst: after ? 6 + 22 * burst(0, 20) : 0,
    ssj2: after ? 6 + 26 * burst(0, 24) : 9,
    unlock: after ? 4 + 20 * burst(0, 24) : 0,
    fatherson: 7,
    mentor: 3,
    beamcannon: 5,
  };
  const shake = shakeBy[fx] ?? 0;
  const sx = shake * Math.sin(frame * 2.7);
  const sy = shake * Math.cos(frame * 3.3);

  const auraBy: Partial<Record<Fx, number>> = {
    transform: after ? 1 : 0.55 + 0.25 * Math.sin(t * 20),
    namek: after ? 0 : 1,
    villain: 1,
    cell: 0.6,
    rage: 1,
    majin: 1,
    sacrifice: 1,
    number1: 1,
    beyond: 1,
    recap: 0.6,
    hero: 1,
    intro: 0.5,
    training: after ? 0 : 0.7,
    clash: 0.8,
    otherworld: 0.4,
    trust: 1,
    spiritbomb: 0.5,
    prince: 0.5,
    goal: 0.5,
    outro: 0.5,
    outburst: after ? 1 : 0,
    ssj2: after ? 1 : 0.55 + 0.25 * Math.sin(t * 20),
    unlock: after ? 1 : 0.3,
    fatherson: 1,
    school: 0.3,
    wild: 0.2,
    brave: 0.8,
    beamcannon: 0.8,
  };
  const aura = auraBy[fx] ?? 0;
  const auraColor =
    fx === 'beyond'
      ? (look.altAura ?? look.superAura)
      : fx === 'majin'
        ? '#C040FF'
        : superMode
          ? look.superAura
          : fx === 'villain' || fx === 'outburst'
            ? '#FF4A4A'
            : fx === 'unlock'
              ? '#FFFFFF'
              : look.aura;
  // Trẻ con / thiếu niên: người nhỏ lại, đầu to hơn tỉ lệ (0.62 → đầu ×1.25)
  const bodyScale = scene?.size ?? 1;
  const partner = scene?.partner;
  const extra: FigureExtra = {
    hair: fx === 'beyond' ? look.altHair : undefined,
    hairStyle: fx === 'beyond' ? look.altStyle : undefined,
    halo: fx === 'otherworld',
    shock: fx === 'brother',
    headScale: bodyScale < 1 ? HEAD * (1 + (1 - bodyScale) * 0.66) : undefined,
    angry: (fx === 'outburst' && after) || (fx === 'ssj2' && !after),
    glasses: look.glasses,
    tears: fx === 'mentor' || (fx === 'outburst' && !after) ? 0.4 + local / 200 : fx === 'tears' ? interpolate(local, [6, 60], [0, 1], clamp) + local / 200 : undefined,
    mark: fx === 'majin',
  };
  const boom = fx === 'planet' && after ? interpolate(ev, [0, 45], [0, 1], {...clamp, easing: (x) => 1 - (1 - x) * (1 - x)}) : 0;
  const blast = fx === 'sacrifice' && after ? interpolate(ev, [0, 34], [0, 1], clamp) : 0;
  const cam = scene?.cam ?? CAM[fx];
  const z = cam.z0 + (cam.z1 - cam.z0) * p;
  // depth 0 = trời (gần như đứng yên), 1 = mặt đất + nhân vật
  const view = (depth: number) => {
    const zz = 1 + (z - 1) * depth;
    const feet = FEET + (cam.feet - FEET) * depth;
    return `translate(${540 + sx * depth},${feet + sy * depth}) scale(${zz}) translate(-540,${-FEET})`;
  };
  const orbY = fx === 'hero' && pal.orb ? pal.orb.y - 260 * p : pal.orb?.y;

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pal.top} />
            <stop offset="0.45" stopColor={pal.mid} />
            <stop offset="0.68" stopColor={pal.bottom} />
          </linearGradient>
          {/* Viền sáng quanh bóng nhân vật: nở vùng hình 4px, tô màu viền, làm mờ, đặt dưới hình gốc */}
          <filter id="rim" x="-60%" y="-30%" width="220%" height="160%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d" />
            <feFlood floodColor={rim} result="c" />
            <feComposite in="c" in2="d" operator="in" result="edge" />
            <feGaussianBlur in="edge" stdDeviation="14" result="halo" />
            <feGaussianBlur in="edge" stdDeviation="2" result="line" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="halo" />
              <feMergeNode in="line" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>

        {/* Trời + vật ở xa: zoom ít hơn để có chiều sâu */}
        <g transform={view(0.25)}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#sky)" />
          <Stars frame={frame} opacity={['intro', 'outro', 'spared', 'goal', 'serve', 'beyond', 'tears', 'baby', 'spiritbomb', 'wild'].includes(fx) || (fx === 'transform' && !after) ? 1 : 0} />
          {pal.orb ? (
            <g>
              <circle cx={pal.orb.x} cy={orbY} r={pal.orb.r * 1.5} fill={pal.orb.c} opacity={0.25} filter="url(#soft)" />
              <circle cx={pal.orb.x} cy={orbY} r={pal.orb.r} fill={pal.orb.c} />
            </g>
          ) : null}
          {fx === 'planet' ? <Planet boom={boom} t={t} /> : null}
          <path d={ridge(3, HORIZON - 40, 330, 90)} fill={pal.far} />
        </g>
        <g transform={view(0.6)}>
          <path d={ridge(7, HORIZON + 10, 170, 70)} fill={pal.near} />
          {fx === 'cell' ? <LoomingRival t={t} /> : null}
          {fx === 'brother' || fx === 'outburst' ? <LongHairRival t={t} /> : null}
          {fx === 'school' ? <Skyline y={HORIZON + 30} /> : null}
          {fx === 'otherworld' ? <Clouds t={t} y={HORIZON + 20} /> : null}
        </g>

        {/* Mặt đất + nhân vật */}
        <g transform={view(1)}>
          <rect x={-600} y={HORIZON + 40} width={W + 1200} height={H} fill={pal.ground} />
          <ellipse cx={540} cy={FEET + 6} rx={260} ry={26} fill="#000000" opacity={0.5} />
          {fx === 'baby' ? (
            <Pod k={interpolate(ev, [-60, 0], [0, 1], clamp)} since={ev} groundY={FEET} />
          ) : (
            <g transform={`translate(${FIG_X[fx] ?? 540},${FEET}) scale(${FIG})`}>
              <Aura color={auraColor} strength={aura} t={t} blurId="soft" />
              <Sparks color={auraColor} strength={aura} frame={frame} speed={fx === 'transform' || fx === 'sacrifice' ? 2.4 : 1} />
              {fx === 'family' ? (
                <g filter="url(#rim)">
                  <Family />
                </g>
              ) : null}
              {fx === 'grandpa' ? (
                <g filter="url(#rim)">
                  <Grandpa x={-330} />
                </g>
              ) : null}
              {partner ? (
                // Người đứng cạnh (con trai, hồn cha…): cùng nét vẽ, màu đè lên look gốc của clip
                <g transform={`translate(${partner.x},0) scale(${partner.scale})`} opacity={partner.ghost ? 0.6 : 1}>
                  <Figure
                    pose={{...pose, armL: POWER, armR: POWER, spread: 40, headDrop: 0}}
                    superMode={partner.superMode ?? false}
                    look={{...reelLook, ...partner.look}}
                    glowId="rim"
                    hairGlowId="glow"
                    extra={{halo: partner.ghost, headScale: partner.kid ? HEAD * 1.25 : undefined}}
                  />
                </g>
              ) : null}
              {fx === 'mentor' ? <Guardian t={t} /> : null}
              {fx === 'wild' ? (
                <>
                  <Sword x={-300} />
                  <Campfire x={330} t={t} />
                </>
              ) : null}
              {fx === 'majin' ? <Lightning frame={frame} /> : null}
              {fx === 'dragonballs' ? <DragonBalls t={t} /> : null}
              <g transform={`scale(${bodyScale})`}>
                <Figure pose={pose} superMode={superMode} look={look} glowId="rim" hairGlowId="glow" extra={extra} />
                {fx === 'fall' ? <DizzyStars cy={-712 - 66 * HEAD * 1.25 - 150} t={t} /> : null}
                {fx === 'training' ? <ChargeBlast since={ev} cx={0} cy={-540 + pose.crouch * 60} t={t} /> : null}
                {fx === 'study' || fx === 'scholar' ? <Desk /> : null}
                {fx === 'brave' ? <Barrage frame={frame} /> : null}
                {fx === 'fatherson' ? <ClashBeams hx={430} hy={-626 + pose.crouch * 60} t={t} /> : null}
                {fx === 'ssj2' && after ? <Lightning frame={frame} /> : null}
              </g>
              {fx === 'rage' ? <Barrage frame={frame} /> : null}
              {fx === 'beamcannon' ? <SpiralBeam hx={430} hy={-626 + pose.crouch * 60} t={t} /> : null}
              {fx === 'clash' ? <ClashBeams hx={430} hy={-626 + pose.crouch * 60} t={t} /> : null}
              {fx === 'spiritbomb' ? <SpiritBomb grow={interpolate(local, [0, 70], [0.2, 1], clamp)} since={ev} frame={frame} /> : null}
            </g>
          )}
          {blast > 0 ? <circle cx={540} cy={FEET - 500 * FIG} r={40 + 1800 * blast} fill="#FFF6D6" opacity={0.92} /> : null}
        </g>

        {fx === 'spared' ? <Rain frame={frame} /> : null}
        {fx === 'transform' && after ? <SpeedLines frame={frame} strength={interpolate(ev, [0, 6, 60], [0, 1, 0.5], clamp)} /> : null}
        {fx === 'serve' ? <SpeedLines frame={frame} strength={0.35} /> : null}
        {(fx === 'outburst' || fx === 'unlock') && after ? <SpeedLines frame={frame} strength={interpolate(ev, [0, 6, 60], [0, 1, 0.4], clamp)} /> : null}
        {fx === 'ssj2' && after ? <SpeedLines frame={frame} strength={interpolate(ev, [0, 6, 60], [0, 1, 0.5], clamp)} /> : null}
        {fx === 'rage' || fx === 'beyond' ? <SpeedLines frame={frame} strength={fx === 'rage' ? 0.5 : 0.3} /> : null}
        {fx === 'tears' ? <Rain frame={frame} /> : null}
        {fx === 'champion' ? <Confetti frame={frame} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
