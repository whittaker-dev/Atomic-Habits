// Âm thanh của Ô Ăn Quan, tự tổng hợp bằng WebAudio (không có file âm thanh nào, nên không dính
// bản quyền và không phải tải gì): sỏi rơi lách cách vào ô gỗ, tiếng sỏi xóc trong tay khi bốc,
// tiếng gõ trầm khi mất lượt, tiếng sỏi đổ vào rổ khi ăn, sáo ngũ cung khi hết ván.
// Trình duyệt chỉ cho phát tiếng sau một lần chạm/bấm, nên nơi nhận thao tác đầu tiên gọi unlockAudio().

const MUTE_KEY = 'oaq.muted';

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

export const sfx = {
  /** Bốc cả ô lên tay: vài viên sỏi chạm nhau. */
  pick: () => [0, 0.03, 0.07].forEach((d, i) => noise(0.03, 0.12 - i * 0.03, 3200, 'bandpass', d)),
  /** Một viên sỏi rơi vào ô gỗ: tiếng gõ khô, cao độ đổi nhẹ cho khỏi đều đều. */
  drop: () => {
    const f = 700 + Math.random() * 220;
    noise(0.035, 0.22, 2400, 'bandpass');
    tone(f, 0.07, 'triangle', 0.13, { to: f * 0.6 });
  },
  /** Mất lượt (gặp ô quan, hai ô trống, quan non): tiếng gõ trầm trên mặt bàn. */
  stop: () => {
    tone(150, 0.25, 'sine', 0.3, { to: 70 });
    noise(0.05, 0.12, 600, 'lowpass');
  },
  /** Ăn: sỏi đổ vào rổ, kèm hai nốt vui. */
  capture: () => {
    [0, 0.05, 0.09, 0.14, 0.2].forEach((d, i) => noise(0.04, 0.18 - i * 0.02, 2600, 'bandpass', d));
    tone(523, 0.16, 'triangle', 0.14, { delay: 0.05 });
    tone(784, 0.24, 'triangle', 0.12, { delay: 0.16 });
  },
  /** Hết ván: sáo ngũ cung. */
  win: () =>
    [523, 587, 659, 784, 880, 1047].forEach((f, i) =>
      tone(f, i === 5 ? 0.7 : 0.2, 'triangle', 0.13, { delay: i * 0.16 }),
    ),
};
