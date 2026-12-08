// Âm thanh của Chicken Shooter, tự tổng hợp bằng WebAudio (không có file âm thanh nào, nên không dính
// bản quyền và không phải tải gì): tiếng bắn tia, gà kêu cục tác khi trúng, tiếng nổ, trứng rơi,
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

/** Nhịp gần nhất của tiếng bắn: bắn liên tục 10 lần mỗi giây, phát hết thì ồn, nên giãn ra. */
let lastShot = 0;

/** Tiếng gà "cục tác": hai nhịp vuông ngắn tụt cao độ. */
function cluck(vol: number, pitch = 1) {
  tone(820 * pitch, 0.07, 'square', vol, { to: 520 * pitch });
  tone(980 * pitch, 0.09, 'square', vol * 0.8, { to: 600 * pitch, delay: 0.08 });
}

export const sfx = {
  shoot: () => {
    if (!ctx) return;
    if (ctx.currentTime - lastShot < 0.11) return;
    lastShot = ctx.currentTime;
    tone(1400, 0.05, 'triangle', 0.035, { to: 700 });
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
  corn: () => tone(1500, 0.05, 'triangle', 0.05, { to: 1800 }),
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
