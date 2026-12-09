import {interpolate} from 'remotion';
import {clamp} from '../theme';
import {Base, buildTimeline, Line, Manifest, Word} from '../english/timeline';

/** Hiệu ứng/tư thế của từng cảnh — mỗi cảnh 1 câu kể */
export type Fx =
  | 'intro'
  | 'baby'
  | 'grandpa'
  | 'fall'
  | 'dragonballs'
  | 'training'
  | 'champion'
  | 'brother'
  | 'otherworld'
  | 'clash'
  | 'trust'
  | 'spiritbomb'
  | 'study'
  | 'outburst'
  | 'wild'
  | 'mentor'
  | 'ssj2'
  | 'fatherson'
  | 'school'
  | 'unlock'
  | 'scholar'
  | 'rusty'
  | 'brave'
  | 'beamcannon'
  | 'prince'
  | 'planet'
  | 'serve'
  | 'villain'
  | 'spared'
  | 'namek'
  | 'tears'
  | 'goal'
  | 'transform'
  | 'family'
  | 'cell'
  | 'rage'
  | 'majin'
  | 'sacrifice'
  | 'number1'
  | 'beyond'
  | 'recap'
  | 'hero'
  | 'outro';

/** Màu nhân vật 2D (minh hoạ na ná, không đồ lại hình gốc). `super*` dùng sau khi biến hình. */
export type Look = {
  skin: string;
  hair: string;
  superHair: string;
  suit: string;
  armor: string;
  accent: string;
  glove: string;
  eye: string;
  superEye: string;
  aura: string;
  superAura: string;
  /** Dạng biến hình thứ 2 (cảnh `beyond`), không có thì dùng màu `super*`; `altStyle` = kiểu tóc của dạng đó */
  altHair?: string;
  altAura?: string;
  altStyle?: 'flame' | 'spiky' | 'turban';
  /** Tóc dạng thường: `flame` dựng ngược (mặc định), `spiky` tua tủa toả 2 bên, `turban` khăn quấn (biến hình vẫn giữ khăn) */
  hairStyle?: 'flame' | 'spiky' | 'turban';
  /** Áo choàng sau lưng + đệm vai cùng màu (rỗng = không có) */
  cape?: string;
  /** Tai nhọn (người ngoài hành tinh) hay tròn (mặc định) */
  ears?: 'round' | 'pointed';
  /** Màu lông mày, mặc định = màu tóc */
  brow?: string;
  glasses?: boolean;
  /** `armor` = giáp + bộ đồ bó (mặc định); `gi` = võ phục không tay, `armor` là màu áo lót, `accent` là đai/băng tay/ủng */
  outfit?: 'armor' | 'gi';
  /** Nét mặt dạng thường: `smirk` nhếch mép mắt xếch (mặc định) hoặc `smile` mắt tròn cười tươi */
  expression?: 'smirk' | 'smile';
};

/** `say` là lời kể tiếng Việt được đọc; phụ đề là `en` (phần *…* tô vàng) + 1 từ vựng [tiếng Anh, nghĩa]. */
export type AnimeLine = Omit<Line, 'speaker'> & {speaker: 'narrator'; en: string; vocab?: [string, string]};
/** Nhân vật thứ 2 đứng cạnh (vd con trai, hồn cha): màu đè lên `look` chính, `x` theo toạ độ nhân vật, `ghost` = mờ + hào quang thiên thần */
export type Partner = {look?: Partial<Look>; x: number; scale: number; superMode?: boolean; ghost?: boolean; kid?: boolean};

/**
 * `items`: các ý hiện lần lượt trên thẻ tóm tắt (cảnh `recap`), mỗi ý bật ra khi giọng đọc tới chữ đầu của ý đó.
 * `card`: thẻ chữ chung cho cảnh không có thẻ riêng. `eventWord`: sự kiện của cảnh xảy ra đúng lúc đọc chữ này.
 * `size`: cỡ người (0.62 trẻ con, 0.8 thiếu niên; mặc định 1). `look`: đổi trang phục riêng cảnh này.
 * `cam`: đè máy quay mặc định của `fx` (cần khi dùng lại 1 `fx` với cỡ người khác).
 */
export type AnimeScene = {
  chip: string;
  fx: Fx;
  lines: AnimeLine[];
  items?: string[];
  card?: {title: string; sub?: string};
  eventWord?: string;
  size?: number;
  look?: Partial<Look>;
  cam?: {z0: number; z1: number; feet: number};
  partner?: Partner;
};
export type AnimeReelData = {
  id: string;
  series: string;
  number: number;
  lang: string;
  character: string;
  anime: string;
  look: Look;
  hook?: string;
  cover: {kicker: string; title: string; sub: string};
  caption: string;
  scenes: AnimeScene[];
};

export type AnimeTimedLine = AnimeLine & {file: string; from: number; dur: number; words?: Word[]};
export type AnimeTimedScene = {scene: AnimeScene; from: number; dur: number; lines: AnimeTimedLine[]};
export type AnimeTimeline = {scenes: AnimeTimedScene[]; total: number};

export function buildAnimeTimeline(reel: AnimeReelData, manifest: Manifest, fps: number): AnimeTimeline {
  // buildTimeline chỉ đọc say/pauseBefore của từng câu và giữ nguyên các trường khác; kiểu Speaker của nó
  // chỉ có com/mia nên phải ép kiểu qua lại
  const t = buildTimeline(reel as unknown as {id: string; scenes: Base[]}, manifest, fps);
  return t as unknown as AnimeTimeline;
}

export function sceneIndexAt(timeline: AnimeTimeline, frame: number): number {
  let i = 0;
  timeline.scenes.forEach((s, n) => {
    if (s.from <= frame) i = n;
  });
  return i;
}

/**
 * Khung hình của "sự kiện" trong cảnh: biến hình đúng lúc đọc chữ "Super", hành tinh nổ / vụ nổ hy sinh
 * ở giữa câu. Tính từ mốc từng chữ của ElevenLabs nên đổi giọng thì sự kiện tự khớp theo.
 */
export function eventFrame(s: AnimeTimedScene, fps: number): number {
  const l = s.lines[0];
  const key = s.scene.eventWord ?? (s.scene.fx === 'transform' ? 'super' : undefined);
  if (key) {
    const w = l.words?.find((x) => x.w.toLowerCase().replace(/[^\p{L}]/gu, '').startsWith(key.toLowerCase()));
    if (w) return l.from + Math.round(w.start * fps);
  }
  const at: Partial<Record<Fx, number>> = {sacrifice: 0.55, namek: 0.55, rage: 0.4, baby: 0.8, spiritbomb: 0.7, unlock: 0.5};
  return l.from + Math.round(l.dur * (at[s.scene.fx] ?? 0.45));
}

const SUPER_FX: Fx[] = ['fatherson', 'trust', 'cell', 'rage', 'majin', 'sacrifice', 'number1', 'beyond', 'recap', 'hero'];

/** Tóc vàng + hào quang vàng: từ lúc biến hình trở đi ở các cảnh "mạnh" */
export function isSuper(s: AnimeTimedScene, frame: number, fps: number): boolean {
  const fx = s.scene.fx;
  if (fx === 'transform' || fx === 'ssj2') return frame >= eventFrame(s, fps);
  return SUPER_FX.includes(fx);
}

/** Trạng thái cảnh tại 1 khung hình. `sinceEvent`: số khung tính từ sự kiện (âm = chưa tới), null nếu cảnh không có sự kiện. */
export type SceneState = {fx: Fx; local: number; p: number; sinceEvent: number | null; superMode: boolean; scene?: AnimeScene};

/** Cảnh có 1 "sự kiện" (chớp sáng + tiếng nổ) */
export const EVENT_FX: Fx[] = ['baby', 'training', 'outburst', 'ssj2', 'unlock', 'planet', 'namek', 'transform', 'rage', 'sacrifice', 'spiritbomb'];

export function sceneState(timeline: AnimeTimeline, frame: number, fps: number): SceneState {
  const i = sceneIndexAt(timeline, frame);
  const s = timeline.scenes[i];
  const end = timeline.scenes[i + 1]?.from ?? timeline.total;
  return {
    fx: s.scene.fx,
    local: frame - s.from,
    p: interpolate(frame, [s.from, end], [0, 1], clamp),
    sinceEvent: EVENT_FX.includes(s.scene.fx) ? frame - eventFrame(s, fps) : null,
    superMode: isSuper(s, frame, fps),
    scene: s.scene,
  };
}
