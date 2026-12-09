import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import '../fonts';
import {FONT} from '../fonts';
import {clamp} from '../theme';
import {Manifest} from '../english/timeline';
import {HookBanner} from '../voxel/VoxelReel';
import {AnimeReelData, AnimeTimedScene, AnimeTimeline, buildAnimeTimeline, EVENT_FX, eventFrame, Fx, sceneIndexAt, sceneState} from './data';
import {Scene2D} from './Scene2D';

const YELLOW = '#FFD23F';
const MINT = '#2EE6A6';
const RED = '#FF4D5E';
const INK = '#0B0F2A';
const PANEL = 'rgba(10,13,34,0.88)';
// Bố cục dọc: nhãn series + nhãn cảnh trên cùng → thẻ phụ → nhân vật ở giữa (chân ở y≈1330) → phụ đề tiếng Anh phía dưới
const TAG_TOP = 100;
const CARD_TOP = 300;
const SUB_TOP = 1330;

export type AnimeProps = {reelId: string; reel?: AnimeReelData; timeline?: AnimeTimeline};

export const calculateAnimeMetadata: CalculateMetadataFunction<AnimeProps> = async ({props}) => {
  const get = async <T,>(p: string): Promise<T> => {
    const res = await fetch(staticFile(p));
    if (!res.ok) throw new Error(`Không đọc được ${p} — đã chạy make-voice chưa?`);
    return res.json();
  };
  const reel = await get<AnimeReelData>(`lessons/${props.reelId}.json`);
  const manifest = await get<Manifest>(`voice/${props.reelId}/manifest.json`);
  const timeline = buildAnimeTimeline(reel, manifest, 30);
  return {durationInFrames: timeline.total, props: {...props, reel, timeline}};
};

/** "the *prince* of…" → phần trong *…* tô màu */
const Marked: React.FC<{text: string; color: string}> = ({text, color}) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((part, i) =>
      part.startsWith('*') ? (
        <span key={i} style={{color}}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

/** Nhãn series nhỏ + nhãn cảnh to (bật ra mỗi lần đổi cảnh) */
const Header: React.FC<{reel: AnimeReelData; timeline: AnimeTimeline}> = ({reel, timeline}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = timeline.scenes[sceneIndexAt(timeline, frame)];
  const pop = spring({frame: frame - s.from, fps, config: {damping: 12, stiffness: 180}});
  return (
    <div style={{position: 'absolute', top: TAG_TOP, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, fontFamily: FONT}}>
      <div style={{fontWeight: 800, fontSize: 34, letterSpacing: 3, color: '#C9D4FF', textShadow: '0 3px 10px rgba(0,0,0,0.7)'}}>
        {reel.series.toUpperCase()} · <span style={{color: YELLOW}}>#{String(reel.number).padStart(2, '0')}</span>
      </div>
      <div
        style={{
          transform: `scale(${0.6 + 0.4 * pop}) rotate(-2deg)`,
          opacity: pop,
          padding: '10px 34px 14px',
          borderRadius: 18,
          background: YELLOW,
          border: `5px solid ${INK}`,
          boxShadow: `0 10px 0 ${INK}`,
          fontWeight: 900,
          fontSize: 76,
          lineHeight: 1,
          color: INK,
          letterSpacing: 2,
          whiteSpace: 'nowrap',
        }}
      >
        {s.scene.chip}
      </div>
    </div>
  );
};

const CardShell: React.FC<{enter: number; children: React.ReactNode; tilt?: number}> = ({enter, children, tilt = 2}) => (
  <div style={{position: 'absolute', top: CARD_TOP, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <div
      style={{
        transform: `translateY(${(1 - enter) * -40}px) scale(${0.8 + 0.2 * enter}) rotate(${tilt}deg)`,
        opacity: enter,
        padding: '18px 36px 22px',
        borderRadius: 24,
        background: PANEL,
        border: '4px solid rgba(255,255,255,0.16)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
        fontFamily: FONT,
        fontWeight: 900,
        color: '#FFFFFF',
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  </div>
);

const Heart: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{verticalAlign: '-0.12em'}}>
    <path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.7 5 6.2 5c2.1 0 3.4 1.2 4.1 2.4.2.3.5.3.7 0C11.7 6.2 13 5 15.1 5c3.5 0 5.3 3.6 3.8 6.9C16.8 16.4 12 21 12 21z" fill={RED} />
  </svg>
);

/** Thẻ phụ của vài cảnh (câu nói, mục tiêu, gia đình, số 1, kêu gọi bình luận) */
const SceneCard: React.FC<{s: AnimeTimedScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - s.from - 6, fps, config: {damping: 13, stiffness: 150}});
  switch (s.scene.fx) {
    case 'spared':
      return (
        <CardShell enter={enter} tilt={-2}>
          <div style={{fontSize: 70, color: YELLOW}}>“Let him go.”</div>
          <div style={{fontSize: 38, color: '#C9D4FF', marginTop: 6}}>— Goku</div>
        </CardShell>
      );
    case 'goal': {
      const fill = interpolate(frame - s.from, [10, 60], [0.05, 0.92], clamp);
      return (
        <CardShell enter={enter}>
          <div style={{fontSize: 44, color: '#C9D4FF', letterSpacing: 2}}>TARGET</div>
          <div style={{fontSize: 70, color: YELLOW}}>SURPASS GOKU</div>
          <div style={{marginTop: 14, width: 560, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.14)', overflow: 'hidden'}}>
            <div style={{width: `${fill * 100}%`, height: '100%', background: `linear-gradient(90deg, ${MINT}, ${YELLOW})`}} />
          </div>
        </CardShell>
      );
    }
    case 'family':
      return (
        <CardShell enter={enter}>
          <div style={{fontSize: 66}}>
            Bulma <Heart size={62} /> Trunks
          </div>
        </CardShell>
      );
    case 'number1':
      return (
        <CardShell enter={enter} tilt={-3}>
          <div style={{fontSize: 130, lineHeight: 1, color: YELLOW}}>#1</div>
          <div style={{fontSize: 56, marginTop: 4}}>GOKU</div>
        </CardShell>
      );
    case 'recap':
      return <RecapCard s={s} />;
    case 'outro':
      return (
        <CardShell enter={enter} tilt={-2}>
          <div style={{fontSize: 56, color: YELLOW}}>Nhân vật tiếp theo?</div>
          <div style={{fontSize: 40, marginTop: 8, color: '#FFFFFF'}}>Bình luận tên nhân vật bạn thích</div>
        </CardShell>
      );
    default:
      return s.scene.card ? (
        <CardShell enter={enter} tilt={-2}>
          <div style={{fontSize: 66, color: YELLOW, whiteSpace: 'nowrap'}}>{s.scene.card.title}</div>
          {s.scene.card.sub ? <div style={{fontSize: 40, color: '#C9D4FF', marginTop: 6}}>{s.scene.card.sub}</div> : null}
        </CardShell>
      ) : null;
  }
};

/**
 * Thẻ tóm tắt cuối clip: các ý trong `items` hiện lần lượt, mỗi ý bật ra đúng lúc giọng đọc tới chữ đầu của ý đó
 * (tìm theo thứ tự trong mốc từng chữ, nên 2 ý cùng bắt đầu bằng "người" vẫn khớp đúng chỗ).
 */
const RecapCard: React.FC<{s: AnimeTimedScene}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const l = s.lines[0];
  const items = s.scene.items ?? [];
  const lower = (w: string) => w.toLowerCase().replace(/[^\p{L}]/gu, '');
  let k = 0;
  const at = items.map((item, i) => {
    const first = lower(item.split(' ')[0]);
    const words = l.words ?? [];
    while (k < words.length && lower(words[k].w) !== first) k++;
    const w = words[k++];
    return l.from + Math.round((w ? w.start : (l.dur / fps) * ((i + 0.5) / items.length)) * fps);
  });
  // Thẻ bật ra cùng lúc ý đầu tiên, để không có lúc thẻ trống
  const enter = spring({frame: frame - (at[0] ?? s.from) + 4, fps, config: {damping: 13, stiffness: 150}});
  return (
    <CardShell enter={enter} tilt={-1}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
        {items.map((item, i) => {
          const pop = spring({frame: frame - at[i], fps, config: {damping: 14, stiffness: 220}});
          return (
            <div key={item} style={{opacity: pop, transform: `translateX(${(1 - pop) * -30}px)`, fontSize: 50, lineHeight: 1.2, whiteSpace: 'nowrap'}}>
              <span style={{color: YELLOW}}>{i + 1}.</span> {item}
            </div>
          );
        })}
      </div>
    </CardShell>
  );
};

/** Phụ đề tiếng Anh của câu đang kể + 1 từ vựng (EN = nghĩa) */
const Subtitle: React.FC<{timeline: AnimeTimeline}> = ({timeline}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = timeline.scenes[sceneIndexAt(timeline, frame)];
  const l = s.lines[0];
  if (frame < l.from - 4) return null;
  const enter = spring({frame: frame - l.from + 4, fps, config: {damping: 16, stiffness: 200}});
  const vocab = interpolate(frame - l.from, [12, 22], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', top: SUB_TOP, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, fontFamily: FONT}}>
      <div
        style={{
          opacity: enter,
          transform: `translateY(${(1 - enter) * 24}px)`,
          padding: '20px 34px 24px',
          borderRadius: 26,
          background: PANEL,
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.25,
          color: '#FFFFFF',
          textAlign: 'center',
        }}
      >
        <Marked text={l.en} color={YELLOW} />
      </div>
      {l.vocab ? (
        <div style={{opacity: vocab, transform: `scale(${0.85 + 0.15 * vocab})`, padding: '8px 26px 12px', borderRadius: 999, background: MINT, color: INK, fontWeight: 900, fontSize: 40}}>
          {l.vocab[0]} = <span style={{fontWeight: 700}}>{l.vocab[1]}</span>
        </div>
      ) : null}
    </div>
  );
};

/** Chớp sáng toàn màn hình lúc biến hình / nổ */
const Flash: React.FC<{timeline: AnimeTimeline}> = ({timeline}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = timeline.scenes[sceneIndexAt(timeline, frame)];
  const fx = s.scene.fx;
  if (!EVENT_FX.includes(fx)) return null;
  const d = frame - eventFrame(s, fps);
  const peak: Partial<Record<Fx, number>> = {planet: 0.45, rage: 0.5, namek: 0.8, baby: 0.6, training: 0.7, outburst: 0.5, unlock: 0.8, ssj2: 0.7};
  const o = fx === 'sacrifice' ? interpolate(d, [20, 34, 60], [0, 1, 0], clamp) : interpolate(d, [0, 3, 18], [0, peak[fx] ?? 0.9, 0], clamp);
  if (o <= 0) return null;
  const color: Partial<Record<Fx, string>> = {planet: '#FF9A5A', rage: '#FF7A3A', baby: '#FFB070', training: '#BFE8FF', spiritbomb: '#E8F4FF', outburst: '#FF7A5A', unlock: '#FFFFFF', ssj2: '#FFE38A'};
  return <AbsoluteFill style={{background: color[fx] ?? '#FFF6D6', opacity: o}} />;
};

export const AnimeReel: React.FC<AnimeProps> = ({reel, timeline}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  if (!reel || !timeline) throw new Error('Thiếu dữ liệu — calculateAnimeMetadata chưa chạy');
  const lines = timeline.scenes.flatMap((s) => s.lines);
  const speaking = (f: number) => lines.some((l) => f >= l.from && f < l.from + l.dur);
  const events = timeline.scenes.filter((s) => EVENT_FX.includes(s.scene.fx));
  const outro = timeline.scenes.find((s) => s.scene.fx === 'outro');

  return (
    <AbsoluteFill style={{background: '#070A1E'}}>
      <Scene2D state={sceneState(timeline, frame, fps)} look={reel.look} frame={frame} fps={fps} />
      {/* Tối nhẹ trên/dưới cho chữ dễ đọc */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,20,0.6) 0%, rgba(4,6,20,0) 26%, rgba(4,6,20,0) 62%, rgba(4,6,20,0.55) 100%)'}} />
      <Flash timeline={timeline} />
      <Header reel={reel} timeline={timeline} />
      <SceneCard s={timeline.scenes[sceneIndexAt(timeline, frame)]} />
      <Subtitle timeline={timeline} />
      {reel.hook ? <HookBanner text={reel.hook} /> : null}

      {lines.map((l) => (
        <Sequence key={l.file} name="Narration" from={l.from} durationInFrames={l.dur}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      <Audio
        name="Music"
        src={staticFile('audio/music.wav')}
        // Nhạc nền nhỏ xuống khi đang kể
        volume={(f) => interpolate(f, [0, 15, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], clamp) * (speaking(f) ? 0.07 : 0.13)}
      />
      {lines.slice(1).map((l) => (
        <Sequence key={`w${l.from}`} name="Cut whoosh" from={l.from - 4} durationInFrames={20}>
          <Audio src={staticFile('audio/whoosh.wav')} volume={0.22} />
        </Sequence>
      ))}
      {events.map((s) => (
        <Sequence key={`b${s.from}`} name={`Boom ${s.scene.fx}`} from={eventFrame(s, fps) + (s.scene.fx === 'sacrifice' ? 18 : 0)} durationInFrames={30}>
          <Audio src={staticFile('audio/stamp.wav')} volume={0.55} />
        </Sequence>
      ))}
      {outro ? (
        <Sequence name="Chime" from={outro.lines[0].from} durationInFrames={40}>
          <Audio src={staticFile('audio/ding.wav')} volume={0.5} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Ảnh bìa: bóng nhân vật tóc vàng + hào quang (khoanh tay, nền bình minh) + tên nhân vật thật to.
 * Facebook cắt ảnh xem trước trong lưới còn khoảng y 420–1500, nên chữ và nhân vật nằm trong dải đó.
 */
export const AnimeCover: React.FC<AnimeProps> = ({reel, timeline}) => {
  const {fps} = useVideoConfig();
  if (!reel || !timeline) throw new Error('Thiếu dữ liệu — calculateAnimeMetadata chưa chạy');
  const hero = timeline.scenes.find((s) => s.scene.fx === 'number1') ?? timeline.scenes[0];
  const frame = hero.from + 20;
  return (
    <AbsoluteFill style={{background: '#070A1E'}}>
      {/* Khung cảnh "số 1" (mặt trời vàng sau lưng, máy quay đặt mặt ở y≈940) để chữ ở nửa trên không che mặt */}
      <Scene2D state={{...sceneState(timeline, frame, fps), fx: 'number1', p: 0.6, superMode: true, scene: undefined}} look={reel.look} frame={frame} fps={fps} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,6,20,0.75) 0%, rgba(4,6,20,0.2) 40%, rgba(4,6,20,0) 55%)'}} />
      <div style={{position: 'absolute', top: 130, left: 40, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, fontFamily: FONT, fontWeight: 900}}>
        <div style={{padding: '8px 30px', borderRadius: 18, background: RED, color: '#FFFFFF', fontSize: 54, letterSpacing: 2, transform: 'rotate(-3deg)'}}>{reel.cover.kicker}</div>
        <div style={{fontSize: Math.min(170, Math.floor(1900 / reel.cover.title.length)), lineHeight: 1, color: YELLOW, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
          {reel.cover.title}
        </div>
        <div style={{fontSize: 50, color: '#FFFFFF', textShadow: '0 4px 14px rgba(0,0,0,0.8)'}}>{reel.cover.sub}</div>
      </div>
    </AbsoluteFill>
  );
};
