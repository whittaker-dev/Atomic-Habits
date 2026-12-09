import {Composition, Folder, Still} from 'remotion';
import {GymVideo, TOTAL} from './GymVideo';
import {Hook} from './scenes/Hook';
import {Overview} from './scenes/Overview';
import {Warmup} from './scenes/Warmup';
import {Bench} from './scenes/Bench';
import {Incline} from './scenes/Incline';
import {Pushup} from './scenes/Pushup';
import {Fly} from './scenes/Fly';
import {Mistake} from './scenes/Mistake';
import {Nutrition} from './scenes/Nutrition';
import {Cta} from './scenes/Cta';
import {calculateLessonMetadata, LessonVideo} from './english/LessonVideo';
import {LESSONS} from './english/lessons';
import {calculateCoverMetadata, LessonCover} from './english/LessonCover';
import {calculateVoxelMetadata, VoxelCover, VoxelReel} from './voxel/VoxelReel';
import {REELS} from './voxel/reels';
import {AnimeCover, AnimeReel, calculateAnimeMetadata} from './anime/AnimeReel';
import {calculateWordQuizCoverMetadata, calculateWordQuizMetadata, WordQuizCover, WordQuizVideo} from './english/WordQuizVideo';

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="NgayTapNguc-Scenes">
      <Composition id="Hook" component={Hook} width={1080} height={1920} fps={30} durationInFrames={210} />
      <Composition id="Overview" component={Overview} width={1080} height={1920} fps={30} durationInFrames={180} />
      <Composition id="Warmup" component={Warmup} width={1080} height={1920} fps={30} durationInFrames={240} />
      <Composition id="Bench" component={Bench} width={1080} height={1920} fps={30} durationInFrames={330} />
      <Composition id="Incline" component={Incline} width={1080} height={1920} fps={30} durationInFrames={300} />
      <Composition id="Pushup" component={Pushup} width={1080} height={1920} fps={30} durationInFrames={270} />
      <Composition id="Fly" component={Fly} width={1080} height={1920} fps={30} durationInFrames={300} />
      <Composition id="Mistake" component={Mistake} width={1080} height={1920} fps={30} durationInFrames={270} />
      <Composition id="Nutrition" component={Nutrition} width={1080} height={1920} fps={30} durationInFrames={330} />
      <Composition id="Cta" component={Cta} width={1080} height={1920} fps={30} durationInFrames={210} />
    </Folder>
    <Composition id="NgayTapNguc" component={GymVideo} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
    <Folder name="TiengAnh">
      {/* durationInFrames thật do calculateLessonMetadata tính từ độ dài giọng đọc */}
      {LESSONS.map((l) => (
        <Composition
          key={l.id}
          id={l.composition}
          component={LessonVideo}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={300}
          defaultProps={{lessonId: l.id}}
          calculateMetadata={calculateLessonMetadata}
        />
      ))}
      {/* Ảnh bìa: npx remotion still TiengAnh-Cover out/x.jpg --props='{"lessonId":"bai-02-thank-you"}' */}
      <Still
        id="TiengAnh-Cover"
        component={LessonCover}
        width={1080}
        height={1920}
        defaultProps={{lessonId: LESSONS[0].id}}
        calculateMetadata={calculateCoverMetadata}
      />
    </Folder>
    <Folder name="DoanTu">
      <Composition
        id="DoanTu-01-School"
        component={WordQuizVideo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={{quizId: 'doan-tu-01-school'}}
        calculateMetadata={calculateWordQuizMetadata}
      />
      {/* Ảnh bìa: npx remotion still DoanTu-Cover out/x.jpg --props='{"quizId":"doan-tu-01-school"}' */}
      <Still
        id="DoanTu-Cover"
        component={WordQuizCover}
        width={1080}
        height={1920}
        defaultProps={{quizId: 'doan-tu-01-school'}}
        calculateMetadata={calculateWordQuizCoverMetadata}
      />
    </Folder>
    <Folder name="Voxel3D">
      {/* Dựng bằng Three.js — khi render cần --gl=angle để Chrome headless có WebGL */}
      {REELS.map((r) => (
        <Composition
          key={r.id}
          id={r.composition}
          component={VoxelReel}
          width={1080}
          height={1920}
          fps={30}
          durationInFrames={300}
          defaultProps={{reelId: r.id}}
          calculateMetadata={calculateVoxelMetadata}
        />
      ))}
      {/* Ảnh bìa: npx remotion still Voxel-Cover out/x.jpg --props='{"reelId":"voxel-01-very-like"}' --gl=angle */}
      <Still
        id="Voxel-Cover"
        component={VoxelCover}
        width={1080}
        height={1920}
        defaultProps={{reelId: 'voxel-01-very-like'}}
        calculateMetadata={calculateVoxelMetadata}
      />
    </Folder>
    <Folder name="Anime">
      {/* Hồ sơ nhân vật anime: kể tiếng Việt, phụ đề tiếng Anh, hình 2D kiểu anime (SVG) */}
      <Composition
        id="Anime-01-Vegeta"
        component={AnimeReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={{reelId: 'anime-01-vegeta'}}
        calculateMetadata={calculateAnimeMetadata}
      />
      <Composition
        id="Anime-02-Goku"
        component={AnimeReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={{reelId: 'anime-02-goku'}}
        calculateMetadata={calculateAnimeMetadata}
      />
      <Composition
        id="Anime-03-Gohan"
        component={AnimeReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={{reelId: 'anime-03-gohan'}}
        calculateMetadata={calculateAnimeMetadata}
      />
      <Composition
        id="Anime-04-Piccolo"
        component={AnimeReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={{reelId: 'anime-04-piccolo'}}
        calculateMetadata={calculateAnimeMetadata}
      />
      {/* Ảnh bìa: npx remotion still Anime-Cover out/x.jpg --props='{"reelId":"anime-01-vegeta"}' */}
      <Still
        id="Anime-Cover"
        component={AnimeCover}
        width={1080}
        height={1920}
        defaultProps={{reelId: 'anime-01-vegeta'}}
        calculateMetadata={calculateAnimeMetadata}
      />
    </Folder>
  </>
);
