import type { Weapon } from './engine';

// Âm thanh của Chicken Shooter, tự tổng hợp bằng WebAudio (không có file âm thanh nào, nên không dính
// bản quyền và không phải tải gì): tiếng bắn theo kiểu súng (đạn nhỏ "piu", đạn nặng "bụp", ray
// "chíu", kẹo lốp bốp, laze ù liền, sét xẹt điện), gà kêu cục tác khi trúng, tiếng nổ, trứng rơi,
// leng keng khi nhặt đồ, tên lửa vút lên rồi nổ trầm, còi báo trùm, nhạc qua chương.
// Trình duyệt chỉ cho phát tiếng sau một lần chạm/bấm, nên nơi nhận thao tác đầu tiên gọi unlockAudio().

const MUTE_KEY = 'chickenshooter.muted';

let ctx: AudioContext | null = null;
let bus: GainNode | null = null;
let muted = false;

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0');
  } catch {
    // Không lưu được thì chỉ áp dụng cho phiên này.
  }
  if (ctx && bus) bus.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.02);
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    ctx = new AudioContext();
    muted = loadMuted();
    bus = ctx.createGain();
    bus.gain.value = muted ? 0 : 0.9;
    bus.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  opts: { to?: number; delay?: number } = {},
) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(bus);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, freq: number, filter: BiquadFilterType, delay = 0) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(freq, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(bus);
  src.start(t);
}

/** Nhịp gần nhất của tiếng đạn vàng: cấp cao bắn gần 8 loạt mỗi giây, phát hết thì ồn, nên giãn ra. */
let lastShot = 0;

/**
 * Tiếng điện "xẹt": nhiễu trắng bị ngắt thành từng chớp dài vài phần nghìn giây, mạnh yếu ngẫu nhiên
 * (nghe lách tách như tia lửa điện), qua lọc cao cho chói.
 */
function crackle(dur: number, vol: number) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime;
  const rate = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.ceil(rate * dur), rate);
  const data = buf.getChannelData(0);
  let on = true;
  let left = 0;
  let amp = 1;
  for (let i = 0; i < data.length; i++) {
    if (left-- <= 0) {
      on = Math.random() < 0.6;
      left = Math.floor(rate * (0.001 + Math.random() * 0.006));
      amp = 0.4 + Math.random() * 0.6;
    }
    data[i] = on ? (Math.random() * 2 - 1) * amp : 0;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 2200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(bus);
  src.start(t);
}

/** Tiếng ù rè của dòng điện: sóng răng cưa nhảy cao độ lung tung mỗi 12 ms. */
function buzz(dur: number, vol: number) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  for (let k = 0; k * 0.012 < dur; k++)
    osc.frequency.setValueAtTime(90 + Math.random() * 260, t + k * 0.012);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1600;
  f.Q.value = 1.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(f).connect(g).connect(bus);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/**
 * Tiếng ù của laze: hai sóng răng cưa lệch nhau vài Hz (nghe "vù vù" đập nhịp) qua lọc thấp, rung âm
 * lượng 22 lần mỗi giây. Dựng một lần rồi chạy mãi, bật tắt bằng âm lượng.
 */
let hum: GainNode | null = null;
let humOn = false;

function makeHum(c: AudioContext, out: GainNode) {
  const g = c.createGain();
  g.gain.value = 0;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1800;
  lp.Q.value = 4;
  const trem = c.createGain();
  trem.gain.value = 0.7;
  const lfo = c.createOscillator();
  lfo.frequency.value = 22;
  const depth = c.createGain();
  depth.gain.value = 0.3;
  lfo.connect(depth).connect(trem.gain);
  for (const f of [165, 167.5]) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.connect(lp);
    o.start();
  }
  lp.connect(trem).connect(g).connect(out);
  lfo.start();
  return g;
}

/** Tiếng gà "cục tác": hai nhịp vuông ngắn tụt cao độ. */
function cluck(vol: number, pitch = 1) {
  tone(820 * pitch, 0.07, 'square', vol, { to: 520 * pitch });
  tone(980 * pitch, 0.09, 'square', vol * 0.8, { to: 600 * pitch, delay: 0.08 });
}

export const sfx = {
  /** Tiếng bắn của súng đang cầm: mỗi kiểu súng một nhóm tiếng (laze ù liền nên không ở đây). */
  fire: (w: Weapon) => {
    if (w === 'set') sfx.zap();
    else if (w === 'phao' || w === 'plasma' || w === 'sieu') sfx.thump();
    else if (w === 'ray') sfx.rail();
    else if (w === 'keo') sfx.pop();
    else sfx.pew();
  },
  /** Đạn nhỏ: "piu" ngắn tụt cao độ. */
  pew: () => {
    if (!ctx) return;
    if (ctx.currentTime - lastShot < 0.11) return;
    lastShot = ctx.currentTime;
    tone(1250, 0.07, 'square', 0.025, { to: 420 });
    tone(2500, 0.03, 'sine', 0.02, { to: 1200 });
  },
  /** Đạn nặng, quả cầu: "bụp" trầm. */
  thump: () => {
    tone(200, 0.14, 'sine', 0.12, { to: 70 });
    noise(0.08, 0.06, 700, 'lowpass');
  },
  /** Ray: tiếng "chíu" xé gió, cao vút rồi tụt nhanh. */
  rail: () => {
    tone(3200, 0.12, 'sawtooth', 0.03, { to: 300 });
    noise(0.06, 0.05, 3000, 'highpass');
  },
  /** Súng kẹo: một tràng "lốp bốp" ngắn. */
  pop: () => {
    [700, 600, 500].forEach((f, i) =>
      tone(f, 0.04, 'square', 0.025, { to: 300, delay: i * 0.025 }),
    );
  },
  /** Sét: "xẹt" điện, lách tách cộng ù rè. */
  zap: () => {
    crackle(0.16, 0.12);
    buzz(0.14, 0.06);
  },
  /** Laze bật hay tắt; gọi mỗi khung hình được, chỉ đổi khi trạng thái đổi. */
  beam: (on: boolean) => {
    if (!ctx || !bus || on === humOn) return;
    humOn = on;
    hum ??= makeHum(ctx, bus);
    hum.gain.setTargetAtTime(on ? 0.05 : 0, ctx.currentTime, 0.04);
  },
  hit: () => noise(0.04, 0.05, 2400, 'bandpass'),
  kill: () => {
    noise(0.18, 0.22, 900, 'lowpass');
    cluck(0.05, 0.9 + Math.random() * 0.3);
  },
  boss: () => {
    noise(0.9, 0.5, 600, 'lowpass');
    tone(110, 0.8, 'sawtooth', 0.15, { to: 40 });
    cluck(0.09, 0.6);
  },
  egg: () => tone(380, 0.12, 'sine', 0.04, { to: 220 }),
  pickup: () => {
    tone(880, 0.08, 'triangle', 0.1);
    tone(1320, 0.12, 'triangle', 0.08, { delay: 0.06 });
  },
  leg: () => tone(1500, 0.05, 'triangle', 0.05, { to: 1800 }),
  level: () =>
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, 'triangle', 0.1, { delay: i * 0.06 })),
  newMissile: () =>
    [784, 988, 1175].forEach((f, i) => tone(f, 0.12, 'square', 0.06, { delay: i * 0.08 })),
  launch: () => noise(0.5, 0.25, 1400, 'bandpass'),
  blast: () => {
    noise(1.2, 0.7, 500, 'lowpass');
    tone(70, 1, 'sine', 0.5, { to: 30 });
  },
  hurt: () => tone(300, 0.2, 'sawtooth', 0.12, { to: 120 }),
  die: () => {
    noise(0.7, 0.5, 800, 'lowpass');
    tone(400, 0.6, 'sawtooth', 0.15, { to: 60 });
  },
  wave: () => [659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.08, { delay: i * 0.1 })),
  /** Còi báo trùm: hai nhịp lên xuống lặp lại. */
  alarm: () =>
    [0, 0.35, 0.7].forEach((d) => tone(440, 0.3, 'sawtooth', 0.08, { to: 880, delay: d })),
  clear: () =>
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, i === 5 ? 0.5 : 0.14, 'triangle', 0.12, { delay: i * 0.13 }),
    ),
  over: () =>
    [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, { delay: i * 0.25 })),
};
