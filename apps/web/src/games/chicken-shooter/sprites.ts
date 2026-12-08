import type { Weapon } from './engine';

// Bộ hình của Chicken Shooter, vẽ bằng SVG (gà phi công, phi thuyền, gà côn đồ, trùm, đạn, bong bóng
// vật phẩm). Mỗi hình được vẽ sẵn một lần thành canvas đúng cỡ hiển thị (nhân mật độ điểm ảnh), rồi
// khung hình nào cũng chỉ việc dán ảnh, nên trên điện thoại vẫn mượt dù hình nhiều chi tiết.
// Cùng một bộ hình dùng cho cả màn chọn phi thuyền (React đặt thẳng SVG vào trang).

// ---------------------------------------------------------------------------- gà

/**
 * Gà côn đồ vẽ theo một khuôn: thân tròn, đầu to, cánh dang rộng, mắt tròn to, mào đỏ ba thuỳ, nét viền
 * cùng tông màu thân (không viền mực đen như giao diện, để gà mềm và "đồ chơi" hơn). Mỗi con có hai tư
 * thế cánh (`-up` là cánh giơ cao) để màn chơi đổi qua lại thành vỗ cánh.
 */
const HEN_TINTS = {
  w: {
    hi: '#ffffff',
    mid: '#f1f1fc',
    lo: '#c9cdee',
    wing: '#f4f5ff',
    wlo: '#c3c8ee',
    ink: '#7a80c4',
  },
  b: {
    hi: '#a9ccff',
    mid: '#5f9bff',
    lo: '#2c62d8',
    wing: '#9cc2ff',
    wlo: '#4a7fe6',
    ink: '#2a3f9a',
  },
  p: {
    hi: '#e2bcff',
    mid: '#b273ff',
    lo: '#7a2fe0',
    wing: '#d6b0ff',
    wlo: '#9a5cf0',
    ink: '#4a2196',
  },
  y: {
    hi: '#fff3a8',
    mid: '#ffd84a',
    lo: '#f0a812',
    wing: '#ffe680',
    wlo: '#f2b82a',
    ink: '#a5640a',
  },
  k: {
    hi: '#ffd6ea',
    mid: '#ff9cc8',
    lo: '#e8589a',
    wing: '#ffc4df',
    wlo: '#f07ab0',
    ink: '#9a2e62',
  },
  g: {
    hi: '#d4ffb0',
    mid: '#8ee86a',
    lo: '#3cae3c',
    wing: '#b8f598',
    wlo: '#5cc84c',
    ink: '#2a7a2e',
  },
};
type Tint = keyof typeof HEN_TINTS;
/** Màu gà thường, xoay vòng theo id để một đội hình có đủ màu. Màu chỉ để vui mắt, không đổi độ bền. */
export const TINTS = Object.keys(HEN_TINTS) as Tint[];

type Extra = { back?: string; eyes?: string; front?: string; comb?: boolean };

function hen(id: string, tint: Tint, up: boolean, extra: Extra = {}) {
  const c = HEN_TINTS[tint];
  const wing = (
    side: 1 | -1,
  ) => `<g transform="translate(${45 + side * 12} 40) scale(${-side * 0.82} 0.82) rotate(${up ? 26 : -8})">
    <path d="M0 -4 C-8 -14 -26 -20 -38 -16 C-42 -14 -40 -10 -36 -9 C-42 -6 -41 -1 -35 -1 C-40 3 -37 8 -31 6 C-33 11 -27 13 -22 9 C-14 10 -4 6 0 4z" fill="url(#${id}-w)" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M-30 -12 C-22 -12 -14 -8 -8 -3 M-31 -4 C-23 -5 -14 -2 -9 1" stroke="${c.wlo}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  const foot = (x: number) =>
    `<g transform="translate(${x} 60)"><path d="M0 -4 V2" stroke="#e8890a" stroke-width="3.2" stroke-linecap="round"/><path d="M0 2 L-5 7 M0 2 L0 8 M0 2 L5 7" stroke="#ffa51f" stroke-width="3.4" stroke-linecap="round"/></g>`;
  // Thân và đầu viền chung một nét: vẽ cả hai bằng nét dày trước, rồi tô đè lên, nên chỗ nối không có vạch.
  const body = '<ellipse cx="45" cy="45" rx="17" ry="16.5"/><circle cx="45" cy="27" r="13"/>';
  return `<symbol id="${id}" viewBox="0 0 90 76" overflow="visible">
  <radialGradient id="${id}-g" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="${c.hi}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.lo}"/></radialGradient>
  <linearGradient id="${id}-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.wing}"/><stop offset="1" stop-color="${c.wlo}"/></linearGradient>
  ${extra.back ?? ''}${wing(-1)}${wing(1)}${foot(38)}${foot(52)}
  <g stroke="${c.ink}" stroke-width="4.4" fill="${c.ink}">${body}</g><g fill="url(#${id}-g)">${body}</g>
  ${extra.comb === false ? '' : '<path d="M37 15 C33 7 39 2 43 7 C43 0 51 0 50 7 C54 2 60 7 55 14 C51 17 41 18 37 15z" fill="#e8261b" stroke="#9a1208" stroke-width="1.8" stroke-linejoin="round"/><path d="M41 9 C42 7 44 7 45 9" stroke="#ff8a7a" stroke-width="1.6" fill="none" stroke-linecap="round"/>'}
  ${extra.eyes ?? '<ellipse cx="39.5" cy="25" rx="5" ry="6" fill="#fff" stroke="#3a2a4a" stroke-width="1.4"/><ellipse cx="50.5" cy="25" rx="5" ry="6" fill="#fff" stroke="#3a2a4a" stroke-width="1.4"/><circle cx="40.5" cy="26" r="3.2" fill="#1a1020"/><circle cx="49.5" cy="26" r="3.2" fill="#1a1020"/><circle cx="41.6" cy="24.6" r="1.2" fill="#fff"/><circle cx="50.6" cy="24.6" r="1.2" fill="#fff"/>'}
  <path d="M39 32 Q45 28 51 32 Q45 35 39 32z" fill="#ffb21f" stroke="#a85a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M41 33 Q45 39 49 33 Q45 35 41 33z" fill="#e0741a" stroke="#a85a00" stroke-width="1.4" stroke-linejoin="round"/>
  <ellipse cx="45" cy="47" rx="9" ry="8" fill="#ffffff" opacity=".28"/>
  ${extra.front ?? ''}
</symbol>`;
}

/** Kính đen và lông mày nhíu: gà nhắm trứng vào bạn. */
const SHADES = `<path d="M32 18 L42 22 M58 18 L48 22" stroke="#3a2a4a" stroke-width="2.6" stroke-linecap="round"/><path d="M32 22 H58 L57 26 C56 31 50 31 48 27 L46 24 H44 L42 27 C40 31 34 31 33 26z" fill="#141020" stroke="#141020" stroke-width="1.2" stroke-linejoin="round"/><path d="M35 24 L38 24 M50 24 L53 24" stroke="#8a86b0" stroke-width="1.6" stroke-linecap="round"/>`;
/** Mũ bảo hiểm xanh có ăng-ten: gà bền gấp bốn. Mũ che mào. */
const HELMET: Extra = {
  comb: false,
  back: '<radialGradient id="g-helmet" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".5" stop-color="#4f8fff"/><stop offset="1" stop-color="#1d4fc9"/></radialGradient>',
  front: `<path d="M31 18 C31 2 59 2 59 18 L59 20 H31z" fill="url(#g-helmet)" stroke="#16307a" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 11 C39 7 44 6 48 7" stroke="#cfe6ff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M45 4 V-4" stroke="#6e7499" stroke-width="2"/><circle cx="45" cy="-4" r="3" fill="#ffb514" stroke="#7a4200" stroke-width="1.4"/><rect x="29" y="17" width="32" height="5" rx="2.5" fill="#2f5fd0" stroke="#16307a" stroke-width="1.6"/>`,
};
/** Áo choàng đỏ của trùm, viền vàng (vua) hoặc viền trắng (Noel). */
const cape = (trim: string) =>
  `<linearGradient id="g-cape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a3d"/><stop offset="1" stop-color="#b3150c"/></linearGradient><path d="M33 36 C24 44 14 56 8 70 C16 66 20 72 27 67 C33 72 38 66 45 70 C52 66 57 72 63 67 C70 72 74 66 82 70 C76 56 66 44 57 36z" fill="url(#g-cape)" stroke="#5a0a06" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 69 C16 66 20 72 27 67 C33 72 38 66 45 70 C52 66 57 72 63 67 C70 72 74 66 80 69" stroke="${trim}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
const KING: Extra = {
  back: cape('#ffc21a'),
  eyes: SHADES,
  front: `<path d="M34 12 L33 1 L39 6 L45 -2 L51 6 L57 1 L56 12z" fill="#ffc21a" stroke="#7a4200" stroke-width="1.8" stroke-linejoin="round"/><rect x="33.5" y="10" width="23" height="4" rx="1.5" fill="#f0a00f" stroke="#7a4200" stroke-width="1.4"/><circle cx="45" cy="7" r="2" fill="#e8261b"/><circle cx="45" cy="-2" r="1.6" fill="#fff1a0"/><path d="M37 40 C41 43 49 43 53 40 L52 44 C48 46 42 46 38 44z" fill="#ffc21a" stroke="#7a4200" stroke-width="1.4"/><circle cx="45" cy="44" r="3" fill="#e8261b" stroke="#7a4200" stroke-width="1.2"/>`,
};
const SANTA: Extra = {
  back: cape('#ffffff'),
  eyes: SHADES,
  front: `<path d="M32 14 C34 0 54 -6 66 2 C60 2 58 6 60 10 L59 15z" fill="#e8261b" stroke="#5a0a06" stroke-width="1.8" stroke-linejoin="round"/><circle cx="67" cy="3" r="4" fill="#fff" stroke="#c9c3dc" stroke-width="1.2"/><rect x="30" y="12" width="31" height="6" rx="3" fill="#fff" stroke="#c9c3dc" stroke-width="1.2"/><path d="M35 36 Q45 48 55 36 Q52 46 45 47 Q38 46 35 36z" fill="#fff" stroke="#c9c3dc" stroke-width="1.2"/>`,
};

const CHICKENS = [
  ...TINTS.flatMap((t) => [hen(`hen-${t}`, t, false), hen(`hen-${t}-up`, t, true)]),
  ...([false, true] as const).flatMap((up) => {
    const u = up ? '-up' : '';
    return [
      hen(`cool${u}`, 'w', up, { eyes: SHADES }),
      hen(`helm${u}`, 'w', up, HELMET),
      hen(`boss${u}`, 'w', up, KING),
      hen(`boss-noel${u}`, 'w', up, SANTA),
    ];
  }),
].join('\n');

type Pose = '' | '-up';
type ChickenId = `hen-${Tint}${Pose}` | `${'cool' | 'helm' | 'boss' | 'boss-noel'}${Pose}`;
type Spec = {
  use: string;
  vb: readonly [number, number];
  box: readonly [number, number, number, number];
  w: number;
};

/** Cỡ vẽ của gà: cánh dang gần chạm con bên cạnh (cột đội hình cách nhau ~58px), trùm chiếm hơn nửa bề ngang sân. */
function chickenSprites(): Record<ChickenId, Spec> {
  const out = {} as Record<ChickenId, Spec>;
  const put = (id: ChickenId, w: number) =>
    (out[id] = { use: id, vb: [90, 76], box: [-2, -10, 94, 90], w });
  for (const pose of ['', '-up'] as const) {
    for (const t of TINTS) put(`hen-${t}${pose}`, 62);
    put(`cool${pose}`, 62);
    put(`helm${pose}`, 64);
    put(`boss${pose}`, 190);
    put(`boss-noel${pose}`, 190);
  }
  return out;
}

// ---------------------------------------------------------------------------- súng

/**
 * Màu của từng súng: huy hiệu rơi ra, viên đạn trên sân và ô súng ở thanh thông tin cùng dùng bảng
 * này. `fill` là màu chính, `ink` viền sẫm, `hi` lõi sáng của viên đạn.
 */
export const GUN_COLORS: Record<Weapon, { fill: string; ink: string; hi: string }> = {
  vang: { fill: '#ffc21a', ink: '#7a4200', hi: '#fff1a0' },
  laze: { fill: '#3fd35a', ink: '#0e5a20', hi: '#d8ffcc' },
  set: { fill: '#3aa0ff', ink: '#0d2a6e', hi: '#dff2ff' },
  phao: { fill: '#ff6a1a', ink: '#7a2400', hi: '#ffe0b0' },
  may: { fill: '#8a96b8', ink: '#2a3050', hi: '#fff6d0' },
  plasma: { fill: '#a35cff', ink: '#3a1280', hi: '#ecdcff' },
  bang: { fill: '#5fd8f0', ink: '#0d5a70', hi: '#effdff' },
  ray: { fill: '#ff4fa0', ink: '#7a0a40', hi: '#ffe0f0' },
  dom: { fill: '#b8e830', ink: '#3a5a00', hi: '#f6ffc8' },
  song: { fill: '#1fc8a8', ink: '#0a5a4a', hi: '#d4fff4' },
  sieu: { fill: '#e040e8', ink: '#5a0a60', hi: '#ffd8ff' },
  xoay: { fill: '#5a6cff', ink: '#1a2280', hi: '#e0e4ff' },
  keo: { fill: '#1f9a4a', ink: '#0a4a20', hi: '#ffffff' },
};

/** Hình vẽ trắng trên huy hiệu, gợi cách bắn của súng (khung 40×40, tâm 20,20). */
const GUN_GLYPHS: Record<Weapon, string> = {
  vang: '<path d="M20 29 L12 13 M20 29 V11 M20 29 L28 13" stroke="#fff" stroke-width="3.4" stroke-linecap="round" fill="none"/>',
  laze: '<rect x="16.5" y="8" width="7" height="24" rx="3.5" fill="#fff"/>',
  set: '<path d="M23 7 L13 22 H19 L16 33 L27 17 H21z" fill="#fff" stroke-linejoin="round"/>',
  phao: '<path d="M20 8 C25 11 26 17 26 24 V31 H14 V24 C14 17 15 11 20 8z" fill="#fff"/>',
  may: '<rect x="17.5" y="7" width="5" height="7" rx="2.5" fill="#fff"/><rect x="17.5" y="16.5" width="5" height="7" rx="2.5" fill="#fff"/><rect x="17.5" y="26" width="5" height="7" rx="2.5" fill="#fff"/>',
  plasma:
    '<circle cx="20" cy="20" r="6" fill="#fff"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="4 3"/>',
  bang: '<path d="M20 7 L24 21 H16z M12 14 L15 27 H9z M28 14 L31 27 H25z" fill="#fff" stroke-linejoin="round"/>',
  ray: '<path d="M20 8 V33" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M14 14 L20 8 L26 14 M15 25 L20 20 L25 25" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  dom: '<circle cx="13" cy="14" r="3" fill="#fff"/><circle cx="25" cy="10" r="2.5" fill="#fff"/><circle cx="29" cy="22" r="3" fill="#fff"/><circle cx="16" cy="27" r="2.5" fill="#fff"/><circle cx="21" cy="19" r="3.4" fill="#fff"/>',
  song: '<path d="M20 33 C9 28 31 23 20 18 C9 13 31 9 20 6" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
  sieu: '<circle cx="20" cy="20" r="5.5" fill="#fff"/><path d="M20 7 V11 M20 29 V33 M7 20 H11 M29 20 H33 M11 11 L14 14 M26 26 L29 29 M29 11 L26 14 M14 26 L11 29" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  xoay: '<path d="M10 29 L17 12 L23 26 L30 10" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  keo: '<circle cx="20" cy="20" r="10" fill="#fff"/><path d="M20 20 L20 10 A10 10 0 0 1 29.5 17z M20 20 L27 27.5 A10 10 0 0 1 15 28.7z M20 20 L10.6 23.4 A10 10 0 0 1 13 12.8z" fill="#e8261b"/><circle cx="20" cy="20" r="10" fill="none" stroke="#c9c3dc" stroke-width="1.2"/>',
};

/** Huy hiệu tròn của một súng: nền màu súng, viền sẫm, bóng sáng phía trên, hình vẽ trắng ở giữa. */
const GUN_ICONS = (Object.keys(GUN_COLORS) as Weapon[])
  .map((w) => {
    const c = GUN_COLORS[w];
    return `<symbol id="i-gun-${w}" viewBox="0 0 40 40"><radialGradient id="i-gun-${w}-g" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="${c.hi}"/><stop offset=".45" stop-color="${c.fill}"/><stop offset="1" stop-color="${c.ink}"/></radialGradient><circle cx="20" cy="20" r="17" fill="url(#i-gun-${w}-g)" stroke="${c.ink}" stroke-width="2.5"/>${GUN_GLYPHS[w]}</symbol>`;
  })
  .join('\n');

// ---------------------------------------------------------------------------- phi thuyền

/**
 * Phi thuyền vẽ theo một khuôn kiểu máy bay chiến đấu: mũi nhọn, thân vát cạnh (nửa phải tối hơn cho
 * ra khối), đuôi xẻ hai vây, khoang lái hình giọt nước có gà phi công ngồi trong. Bốn chiếc chỉ khác
 * màu thân và kiểu cánh. Cánh vẽ một bên rồi lật gương sang bên kia.
 */
type ShipLook = { id: string; hull: string; accent: string; wing: string; deco?: string };

const LINE = 'stroke="#1a1440" stroke-width="3.5" stroke-linejoin="round"';
const HULL =
  'M70 0 L82 18 L90 46 L94 86 L104 112 L88 124 L70 116 L52 124 L36 112 L46 86 L50 46 L58 18z';
const CANOPY = 'M70 26 C80 36 88 48 88 62 A18 18 0 0 1 52 62 C52 48 60 36 70 26z';
const NACELLE = 'M34 68 L40 80 V118 L36 124 H32 L28 118 V80z';

function ship({ id, hull, accent, wing, deco = '' }: ShipLook) {
  const side = (x: string) => `${x}<g transform="matrix(-1 0 0 1 140 0)">${x}</g>`;
  return `<symbol id="${id}" viewBox="0 0 140 150" overflow="visible">
    <ellipse cx="34" cy="132" rx="7" ry="20" fill="url(#g-jet)"/><ellipse cx="106" cy="132" rx="7" ry="20" fill="url(#g-jet)"/><ellipse cx="70" cy="130" rx="9" ry="20" fill="url(#g-jet)"/>
    ${side(`${wing}<path d="${NACELLE}" fill="url(#g-pod)" ${LINE}/><path d="M30 110 H38" stroke="#3a3f5c" stroke-width="5"/>`)}
    <path d="${HULL}" fill="url(#${hull})" ${LINE}/>
    <path d="M70 0 L82 18 L90 46 L94 86 L104 112 L88 124 L70 116z" fill="#0a0620" opacity=".16"/>
    <path d="M70 0 L76 9 H64z" fill="${accent}" ${LINE}/>
    <path d="M63 12 L55 40" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
    ${deco}
    <path d="${CANOPY}" fill="#1d2b5c"/>
    <g clip-path="url(#cs-canopy)"><use href="#hero-face" x="46" y="30" width="48" height="48"/></g>
    <path d="${CANOPY}" fill="url(#g-glass)" stroke="#1a1440" stroke-width="4" stroke-linejoin="round"/>
    <path d="M58 52 Q61 41 68 34" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </symbol>`;
}

const wing = (d: string, stripe: string, color: string) =>
  `<path d="${d}" fill="url(#g-wing)" ${LINE}/><path d="${stripe}" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

const SHIP_SYMBOLS = [
  `<clipPath id="cs-canopy"><path d="${CANOPY}"/></clipPath>`,
  // Vàng Tia Chớp (nhanh): cánh lưỡi dao xuôi hẳn về sau.
  ship({
    id: 'hero-ship-y',
    hull: 'g-hullY3',
    accent: '#ff4a3d',
    wing: wing('M50 54 L4 108 L8 116 L42 104z', 'M46 64 L14 104', '#ff4a3d'),
    deco: '<path d="M72 84 L60 100 H69 L64 114 L80 96 H71 L77 84z" fill="#ff4a3d" stroke="#7a1a10" stroke-width="2" stroke-linejoin="round"/>',
  }),
  // Xanh Bão Biển (chịu hai đòn): cánh bản rộng, mép sau xẻ răng cưa như giáp.
  ship({
    id: 'hero-ship-b',
    hull: 'g-hullB3',
    accent: '#ffd23d',
    wing: wing('M50 50 L18 66 L2 106 L16 102 L22 114 L44 102z', 'M46 60 L22 72 L10 98', '#ffd23d'),
    deco: '<path d="M50 96 H90" stroke="#ffd23d" stroke-width="6"/>',
  }),
  // Đỏ Hoả Lực (đạn mạnh): cánh vuông vức, đầu cánh gắn nòng pháo.
  ship({
    id: 'hero-ship-r',
    hull: 'g-hullR3',
    accent: '#ffd23d',
    wing: `${wing('M48 60 L10 82 L10 110 L44 102z', 'M44 70 L16 86', '#ffd23d')}<path d="M10 92 V58 L15 44 L20 58 V92z" fill="url(#g-pod)" ${LINE}/>`,
    deco: '<path d="M50 90 L70 102 L90 90" stroke="#ffd23d" stroke-width="6" fill="none" stroke-linejoin="round"/>',
  }),
  // Tím Bóng Đêm (nhanh và bền): cánh chúc ra trước, thêm cánh mũi nhỏ.
  ship({
    id: 'hero-ship-p',
    hull: 'g-hullP3',
    accent: '#d0b0ff',
    wing: `${wing('M50 72 L2 58 L16 80 L6 112 L44 104z', 'M44 78 L14 66', '#9a5cff')}<path d="M54 30 L38 44 L52 44z" fill="url(#g-wing)" ${LINE}/>`,
  }),
].join('\n');

export const DEFS = `
${CHICKENS}
  <radialGradient id="g-white" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1eef8"/><stop offset="1" stop-color="#c9c3dc"/></radialGradient>
  <linearGradient id="g-comb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b57"/><stop offset="1" stop-color="#d81f14"/></linearGradient>
  <linearGradient id="g-beak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24a"/><stop offset="1" stop-color="#ff9a12"/></linearGradient>
  <radialGradient id="g-glass" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".3" stop-color="#bff1ff" stop-opacity=".12"/><stop offset=".8" stop-color="#7fd0ff" stop-opacity=".1"/><stop offset="1" stop-color="#3aa8e8" stop-opacity=".45"/></radialGradient>
  <linearGradient id="g-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#8ff0ff"/><stop offset="1" stop-color="#2a7bff" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd3ea"/></linearGradient>
  <linearGradient id="g-hull-y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e88a0c"/><stop offset=".45" stop-color="#ffd23d"/><stop offset=".6" stop-color="#ffe88a"/><stop offset="1" stop-color="#f0960f"/></linearGradient>
  <linearGradient id="g-hull-b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1557c7"/><stop offset=".45" stop-color="#3aa0ff"/><stop offset=".6" stop-color="#9fd6ff"/><stop offset="1" stop-color="#1a5fd0"/></linearGradient>
  <linearGradient id="g-hull-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3150c"/><stop offset=".45" stop-color="#ff4a3d"/><stop offset=".6" stop-color="#ff9a8f"/><stop offset="1" stop-color="#bd1b10"/></linearGradient>
  <linearGradient id="g-hull-p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a24b8"/><stop offset=".45" stop-color="#9a5cff"/><stop offset=".6" stop-color="#d0b0ff"/><stop offset="1" stop-color="#5f28c0"/></linearGradient>
  <radialGradient id="g-alien" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#b8ff8a"/><stop offset="1" stop-color="#3fbf3a"/></radialGradient>
  <radialGradient id="g-bubble" cx="35%" cy="28%" r="78%"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".25" stop-color="#d8f2ff" stop-opacity=".35"/><stop offset=".85" stop-color="#7cc8ff" stop-opacity=".25"/><stop offset="1" stop-color="#bfe8ff" stop-opacity=".9"/></radialGradient>
  <radialGradient id="g-egg" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffbf2e"/></radialGradient>
  <radialGradient id="g-plasma" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f6ffd8"/><stop offset=".45" stop-color="#7cf05e"/><stop offset="1" stop-color="#1f9a3a"/></radialGradient>
  <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a0"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#e8890a"/></linearGradient>
  <symbol id="bubble" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="url(#g-bubble)" stroke="#d8f2ff" stroke-width="2.5"/><path d="M12 22 a20 20 0 0 1 16 -12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></symbol>
  <symbol id="i-shield" viewBox="0 0 40 40"><path d="M20 3 L35 9 V20 C35 30 27 36 20 38 C13 36 5 30 5 20 V9z" fill="#2b8cff" stroke="#0d2a6e" stroke-width="2.5"/><path d="M20 7 L31 11 V20 C31 27 26 31 20 33z" fill="#7cc8ff"/><path d="M13 20 l5 5 9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-star" viewBox="0 0 40 40"><path d="M20 3 l5 11 12 1.5 -9 8 2.6 12 -10.6 -6 -10.6 6 2.6 -12 -9 -8 12 -1.5z" fill="url(#g-gold)" stroke="#8a4a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 15 l3 -6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></symbol>
  <symbol id="i-rocket" viewBox="0 0 40 40"><path d="M20 3 C28 9 29 22 26 30 H14 C11 22 12 9 20 3z" fill="#fff" stroke="#1a1440" stroke-width="2.5"/><circle cx="20" cy="15" r="4" fill="#3aa0ff" stroke="#1a1440" stroke-width="2"/><path d="M14 24 l-6 8 7 -2 M26 24 l6 8 -7 -2" fill="#ff4a3d" stroke="#1a1440" stroke-width="2"/><path d="M16 30 Q20 40 24 30z" fill="#ffb020"/></symbol>
  <symbol id="i-heart" viewBox="0 0 40 36"><path d="M20 34 C8 25 2 18 2 11 C2 5 7 1 12 1 C16 1 19 4 20 7 C21 4 24 1 28 1 C33 1 38 5 38 11 C38 18 32 25 20 34z" fill="#ff4a5c" stroke="#6a0a14" stroke-width="2.5"/><path d="M9 8 q3 -4 7 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></symbol>
  <radialGradient id="g-hullY3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3a8"/><stop offset=".45" stop-color="#ffc928"/><stop offset="1" stop-color="#e07a06"/></radialGradient>
  <radialGradient id="g-hullB3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#d6f0ff"/><stop offset=".45" stop-color="#3aa0ff"/><stop offset="1" stop-color="#0f45b0"/></radialGradient>
  <radialGradient id="g-hullR3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".45" stop-color="#ff4a3d"/><stop offset="1" stop-color="#a5120a"/></radialGradient>
  <radialGradient id="g-hullP3" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#eadbff"/><stop offset=".45" stop-color="#9a5cff"/><stop offset="1" stop-color="#4a1aa0"/></radialGradient>
  <radialGradient id="g-pod" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d4d8ec"/><stop offset="1" stop-color="#8088b0"/></radialGradient>
  <radialGradient id="g-jet" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#9ff4ff"/><stop offset=".7" stop-color="#2a8cff" stop-opacity=".7"/><stop offset="1" stop-color="#2a8cff" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-tail" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb020" stop-opacity="0"/><stop offset=".7" stop-color="#ffd23d" stop-opacity=".7"/><stop offset="1" stop-color="#fffbe0"/></linearGradient>
  <radialGradient id="g-hen" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f3eefb"/><stop offset="1" stop-color="#bdb4d6"/></radialGradient>
  <symbol id="hero-face" viewBox="0 0 60 60">
    <path d="M17 18 C13 6 24 2 27 11 C27 1 38 0 37 11 C41 3 52 7 45 19z" fill="url(#g-comb)" stroke="#3a1206" stroke-width="2.4" stroke-linejoin="round"/>
    <ellipse cx="30" cy="34" rx="20" ry="19" fill="url(#g-hen)" stroke="#2a1a3a" stroke-width="2.4"/>
    <path d="M11 22 Q30 12 49 22 L48 28 Q30 19 12 28z" fill="#3a3f5c" stroke="#14162a" stroke-width="2"/>
    <circle cx="21" cy="22" r="6.5" fill="#7fe3ff" stroke="#14162a" stroke-width="2"/><circle cx="39" cy="22" r="6.5" fill="#7fe3ff" stroke="#14162a" stroke-width="2"/>
    <path d="M18 20 l3 -2 M36 20 l3 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="23" cy="33" rx="3.2" ry="4" fill="#1a1020"/><ellipse cx="37" cy="33" rx="3.2" ry="4" fill="#1a1020"/><circle cx="24" cy="31.6" r="1.3" fill="#fff"/><circle cx="38" cy="31.6" r="1.3" fill="#fff"/>
    <path d="M22 40 Q30 35 38 40 Q30 50 22 40z" fill="url(#g-beak)" stroke="#7a3a00" stroke-width="2" stroke-linejoin="round"/>
    <path d="M24 42 Q30 46 36 42" stroke="#7a3a00" stroke-width="1.6" fill="none"/>
    <ellipse cx="17" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/><ellipse cx="43" cy="40" rx="3" ry="2" fill="#ff9aa8" opacity=".7"/>
  </symbol>
${SHIP_SYMBOLS}
${GUN_ICONS}
  <symbol id="egg-drop" viewBox="0 0 22 28"><ellipse cx="11" cy="15" rx="8.5" ry="11" fill="url(#g-white)" stroke="#5a4a6a" stroke-width="2"/><ellipse cx="8" cy="10" rx="2.2" ry="3.4" fill="#fff"/></symbol>
  <symbol id="bolt" viewBox="0 0 24 110" overflow="visible">
    <path d="M12 110 C7 80 3 40 4 22 Q12 12 20 22 C21 40 17 80 12 110z" fill="url(#g-tail)"/>
    <ellipse cx="12" cy="17" rx="10" ry="15" fill="#ffd23d" opacity=".45"/>
    <ellipse cx="12" cy="17" rx="7" ry="11" fill="#fffbe0" stroke="#ff9a12" stroke-width="2.4"/>
    <ellipse cx="10" cy="13" rx="2.4" ry="4" fill="#fff"/>
  </symbol>
  <symbol id="feather" viewBox="0 0 16 30"><path d="M8 2 C16 10 14 22 8 28 C2 22 0 10 8 2z" fill="#fff" stroke="#bdb4d6" stroke-width="1.5"/><path d="M8 4 V28" stroke="#bdb4d6" stroke-width="1.2"/></symbol>
  <linearGradient id="g-leg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc35a"/><stop offset=".55" stop-color="#e07a1e"/><stop offset="1" stop-color="#a8460c"/></linearGradient>
  <symbol id="drumstick" viewBox="0 0 44 44"><path d="M27 17 L36 28" stroke="#5a2a00" stroke-width="7.5" stroke-linecap="round"/><path d="M27 17 L36 28" stroke="#fff6e4" stroke-width="4.2" stroke-linecap="round"/><circle cx="35" cy="31" r="3.6" fill="#fff6e4" stroke="#5a2a00" stroke-width="2"/><circle cx="39" cy="27" r="3.6" fill="#fff6e4" stroke="#5a2a00" stroke-width="2"/><path d="M36.6 29.2 L37.6 28.4" stroke="#fff6e4" stroke-width="3"/><path d="M6 16 C4 6 16 2 24 6 C32 10 32 20 26 24 C20 28 8 26 6 16z" fill="url(#g-leg)" stroke="#5a2a00" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 11 C12 7 17 6 20 7" stroke="#fff1c0" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="14" cy="18" r="1.2" fill="#a8460c" opacity=".6"/><circle cx="20" cy="15" r="1" fill="#a8460c" opacity=".6"/></symbol>
  <linearGradient id="g-santa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a4e"/><stop offset="1" stop-color="#c8170e"/></linearGradient>
  <symbol id="i-life" viewBox="0 0 40 40"><use href="#i-heart" x="2" y="4" width="36" height="32"/></symbol>
  <symbol id="hat" viewBox="0 0 70 70" overflow="visible"><path d="M14 22 C18 2 44 -6 60 4 C52 4 50 10 52 14 L54 22z" fill="url(#g-santa)" stroke="#5a0a06" stroke-width="2.4" stroke-linejoin="round"/><circle cx="62" cy="6" r="6" fill="#fff" stroke="#c9c3dc" stroke-width="1.6"/><rect x="10" y="18" width="48" height="10" rx="5" fill="#fff" stroke="#c9c3dc" stroke-width="1.6"/></symbol>

`;

/** Huy hiệu súng trong bong bóng rơi ra. */
function gunSprites(): Record<`i-gun-${Weapon}`, Spec> {
  const out = {} as Record<`i-gun-${Weapon}`, Spec>;
  for (const w of Object.keys(GUN_COLORS) as Weapon[])
    out[`i-gun-${w}`] = { use: `i-gun-${w}`, vb: [40, 40], box: [0, 0, 40, 40], w: 26 };
  return out;
}

/** Tên hình, khung nhìn (viewBox) và cỡ vẽ mặc định trên sân (px logic). Khung nhìn chừa lề cho lửa. */
export const SPRITES = {
  'ship-vang': { use: 'hero-ship-y', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-xanh': { use: 'hero-ship-b', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-do': { use: 'hero-ship-r', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  'ship-tim': { use: 'hero-ship-p', vb: [140, 150], box: [-6, -4, 152, 186], w: 74 },
  ...chickenSprites(),
  hat: { use: 'hat', vb: [70, 70], box: [-6, -4, 82, 84], w: 50 },
  egg: { use: 'egg-drop', vb: [22, 28], box: [0, 0, 22, 28], w: 13 },
  'bolt-vang': { use: 'bolt', vb: [24, 110], box: [-4, -2, 32, 116], w: 18 },
  bubble: { use: 'bubble', vb: [60, 60], box: [0, 0, 60, 60], w: 40 },
  ...gunSprites(),
  'i-star': { use: 'i-star', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  'i-shield': { use: 'i-shield', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  'i-life': { use: 'i-life', vb: [40, 40], box: [0, 0, 40, 40], w: 24 },
  leg: { use: 'drumstick', vb: [44, 44], box: [0, 0, 44, 44], w: 24 },
  feather: { use: 'feather', vb: [16, 30], box: [0, 0, 16, 30], w: 9 },
  rocket: { use: 'i-rocket', vb: [40, 40], box: [0, 0, 40, 40], w: 26 },
} as const;
export type SpriteId = keyof typeof SPRITES;

export type Baked = { img: CanvasImageSource; w: number; h: number };

/** Một tài liệu SVG đứng riêng cho hình `id`, để trình duyệt vẽ thành ảnh. */
export function spriteSvg(id: SpriteId, pxWidth: number): string {
  const s = SPRITES[id];
  const [x, y, w, h] = s.box;
  const ph = Math.round((pxWidth * h) / w);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pxWidth}" height="${ph}" viewBox="${x} ${y} ${w} ${h}"><defs>${DEFS}</defs><use href="#${s.use}" width="${s.vb[0]}" height="${s.vb[1]}"/></svg>`;
}

/**
 * Vẽ sẵn cả bộ hình theo `scale` (px thật trên một px logic). `onProgress` nhận 0..1 sau mỗi hình
 * (màn loading dùng để báo tiến độ thật).
 */
export async function bakeSprites(
  scale: number,
  onProgress?: (p: number) => void,
): Promise<Record<SpriteId, Baked>> {
  const ids = Object.keys(SPRITES) as SpriteId[];
  const out = {} as Record<SpriteId, Baked>;
  let done = 0;
  await Promise.all(
    ids.map(async (id) => {
      const s = SPRITES[id];
      const [, , bw, bh] = s.box;
      const w = s.w;
      const h = (w * bh) / bw;
      const pxW = Math.max(8, Math.round(w * scale));
      const pxH = Math.round((pxW * bh) / bw);
      const url = URL.createObjectURL(new Blob([spriteSvg(id, pxW)], { type: 'image/svg+xml' }));
      try {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
        await img.decode();
        const cv = document.createElement('canvas');
        cv.width = pxW;
        cv.height = pxH;
        cv.getContext('2d')!.drawImage(img, 0, 0, pxW, pxH);
        out[id] = { img: cv, w, h };
      } finally {
        URL.revokeObjectURL(url);
        onProgress?.(++done / ids.length);
      }
    }),
  );
  return out;
}

const baked = new Map<number, Promise<Record<SpriteId, Baked>>>();

/**
 * Bộ hình đã vẽ sẵn cho một mức phóng to, làm tròn tới 0,5 để màn loading và màn chơi dùng chung
 * (đổi cỡ cửa sổ một chút không phải vẽ lại).
 */
export function spritesFor(scale: number, onProgress?: (p: number) => void) {
  const bucket = Math.max(1, Math.round(scale * 2) / 2);
  let p = baked.get(bucket);
  if (!p) {
    p = bakeSprites(bucket, onProgress);
    baked.set(bucket, p);
  } else onProgress?.(1);
  return p;
}
