import type { Sfx } from './view3d';

// Tiếng động của Xì Tố, tổng hợp bằng WebAudio (không có tệp âm thanh): bài lướt, chip lách cách,
// ổ quay lạch cạch, lên cò, tiếng tạch khô và tiếng nổ. AudioContext chỉ mở sau lần chạm đầu tiên
// (trình duyệt chặn âm thanh tự phát), nên mọi hàm đều im lặng cho tới lúc đó.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

export function unlockAudio() {
  if (ctx) return void ctx.resume();
  try {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

export function setMuted(m: boolean) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.7;
}
export const isMuted = () => muted;

function noise(seconds: number) {
  const c = ctx!;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

/** Tiếng nhiễu qua bộ lọc, to nhanh rồi tắt dần. */
function burst(
  at: number,
  seconds: number,
  freq: number,
  type: BiquadFilterType,
  gain: number,
  q = 1,
) {
  const c = ctx!;
  const src = noise(seconds);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  src.connect(f).connect(g).connect(master!);
  src.start(at);
  src.stop(at + seconds);
}

function tone(
  at: number,
  seconds: number,
  freq: number,
  endFreq: number,
  gain: number,
  type: OscillatorType = 'sine',
) {
  const c = ctx!;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(endFreq, at + seconds);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  o.connect(g).connect(master!);
  o.start(at);
  o.stop(at + seconds);
}

/** Tiếng kim loại khô: vài nhịp nhiễu cao rất ngắn chồng lên nhau. */
function metal(at: number, gain: number) {
  burst(at, 0.03, 3200, 'bandpass', gain, 6);
  burst(at + 0.004, 0.05, 1800, 'bandpass', gain * 0.6, 8);
  tone(at, 0.04, 2400, 1800, gain * 0.15, 'square');
}

export function play(s: Sfx) {
  if (!ctx || !master || muted) return;
  const t = ctx.currentTime + 0.005;
  switch (s) {
    case 'deal':
      burst(t, 0.12, 2400, 'highpass', 0.25);
      break;
    case 'flip':
      burst(t, 0.07, 1500, 'bandpass', 0.35, 2);
      burst(t + 0.05, 0.05, 2600, 'highpass', 0.2);
      break;
    case 'chip':
      for (let i = 0; i < 3; i++) tone(t + i * 0.035, 0.05, 3800 - i * 300, 3000, 0.08, 'triangle');
      break;
    case 'spin':
      // Ổ quay lạch cạch, thưa dần khi chậm lại.
      for (let i = 0, at = 0; i < 18; i++) {
        metal(t + at, 0.18);
        at += 0.035 + i * i * 0.0012;
      }
      break;
    case 'cock':
      metal(t, 0.5);
      metal(t + 0.09, 0.7);
      break;
    case 'click':
      metal(t, 0.9);
      tone(t, 0.08, 900, 500, 0.12, 'square');
      break;
    case 'bang':
      burst(t, 1.4, 900, 'lowpass', 2.2, 0.7);
      burst(t, 0.25, 4000, 'highpass', 1.2);
      tone(t, 0.6, 120, 35, 1.4);
      break;
    case 'thud':
      tone(t, 0.35, 90, 40, 0.9);
      burst(t, 0.2, 300, 'lowpass', 0.6);
      break;
  }
}

/** Nhịp tim lúc súng đang kề đầu mình; trả về hàm dừng. */
export function heartbeat(): () => void {
  if (!ctx || !master || muted) return () => {};
  let alive = true;
  let n = 0;
  const beat = () => {
    if (!alive || !ctx) return;
    const t = ctx.currentTime + 0.01;
    tone(t, 0.14, 70, 45, 0.7);
    tone(t + 0.18, 0.12, 62, 42, 0.5);
    n++;
    setTimeout(beat, Math.max(420, 800 - n * 60));
  };
  beat();
  return () => {
    alive = false;
  };
}
