'use client';

import { useEffect, useRef, useState } from 'react';
import { artUrl } from './art';
import { unlockAudio } from './audio';
import { Guide } from './guide';
import { DEFAULT_OPTIONS, newMatch, type Match, type Options } from './rules';
import { HomeScreen, MatchScreen } from './screens';
import { Splash } from './splash';
import { loadMatch, loadNames, loadOptions, saveMatch, saveNames, saveOptions } from './store';
import { FONT_URL, VARS } from './theme';
import { createBoardView, type BoardView } from './view3d';

// Khung của Ô Ăn Quan: màn loading, màn vào game và ván chơi dùng chung một cảnh 3D (bàn gỗ trên
// chiếu nằm sau mọi màn, chỉ đổi góc nhìn). Có ván dở thì F5 vào thẳng ván đó.

// Gỗ khắc và chiếu cói vẽ bằng CSS cho mọi biển, nút, thẻ; tiêu đề lấy màu chữ khắc thay vì màu của app.
const CSS = `
.oq-root ::selection{background:#c0392b;color:#fff4dc}
.oq-root{caret-color:#c0392b}
.oq-root :focus-visible{outline:3px solid #fff4dc;outline-offset:2px;box-shadow:0 0 0 6px #5b3214}
.oq-root :is(h1,h2,h3){color:inherit}
.oq-plank{
  background-color:#c98a4b;
  background-image:linear-gradient(180deg,rgb(255 238 205/.28),rgb(255 238 205/0) 45%,rgb(70 35 8/.16)),var(--oq-wood-img,none);
  background-size:100% 100%,420px 105px;
  border:3px solid #7a4a22;border-radius:18px;
  box-shadow:inset 0 2px 0 rgb(255 236 205/.5),inset 0 -3px 0 rgb(80 40 12/.28),0 10px 20px -10px rgb(60 30 8/.75);
}
.oq-carve{color:#5b3214;text-shadow:0 1px 0 rgb(255 232 195/.55)}
.oq-engrave{color:#61320f;text-shadow:0 -1.5px 0 rgb(55 22 4/.55),0 1.5px 0 rgb(255 226 182/.65)}
.oq-sign{position:relative;border-radius:10px;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)}
.oq-sign::before{content:'';position:absolute;inset:7px;border:2px solid rgb(90 45 15/.45);border-radius:6px;box-shadow:0 1px 0 rgb(255 230 190/.45),inset 0 1px 0 rgb(255 230 190/.35);pointer-events:none;clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 9px,100% calc(100% - 9px),calc(100% - 9px) 100%,9px 100%,0 calc(100% - 9px),0 9px)}
.oq-sign-wrap{filter:drop-shadow(0 10px 12px rgb(60 30 8/.55))}
.oq-press{transition:transform .12s ease-out,filter .2s}
.oq-press:active{transform:translateY(2px) scale(.98)}
.oq-press:hover{filter:brightness(1.05)}
.oq-quiet{filter:saturate(.75) brightness(.92)}
.oq-token{background:#fff4dc;color:#5b3214;border:2px solid #7a4a22;box-shadow:0 4px 8px -4px rgb(40 20 5/.7)}
.oq-token-empty{background:#f1e4cb;color:#7a5532}
.oq-token-dim{background:#e6d8be;color:#6f5034;border-color:#a8865f;box-shadow:none}
.oq-mat{background:#e2b56c var(--oq-mat-img,none) 0 0/512px 340px}
.oq-root ::-webkit-scrollbar{width:10px}
.oq-root ::-webkit-scrollbar-thumb{background:#a86a34;border-radius:8px;border:2px solid #d8b46a}
@keyframes oq-drop{0%{transform:translateY(-14px) scale(.8)}70%{transform:translateY(2px)}100%{transform:none}}
.oq-drop{animation:oq-drop .38s cubic-bezier(.2,.8,.3,1.2) both}
@media (prefers-reduced-motion:reduce){.oq-drop{animation:none}.oq-press{transition:none}}
`;

type Phase = 'splash' | 'home' | 'match';

export function OAnQuan() {
  const host = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<BoardView | null>(null);
  const tapRef = useRef<(cell: number | null) => void>(() => {});
  const [phase, setPhase] = useState<Phase>('splash');
  const [guide, setGuide] = useState(false);
  const [names, setNamesState] = useState<[string, string]>(['', '']);
  const [opts, setOptsState] = useState<Options>(DEFAULT_OPTIONS);
  const [match, setMatchState] = useState<Match | null>(null);

  // Đọc máy sau khi gắn vào trang: máy chủ không có localStorage.
  useEffect(() => {
    setNamesState(loadNames());
    setOptsState(loadOptions());
    setMatchState(loadMatch());
  }, []);

  useEffect(() => {
    // Biển gỗ và chiếu trên giao diện lấy đúng ảnh gỗ, ảnh chiếu của cảnh 3D (art.ts).
    const root = host.current!.parentElement!;
    root.style.setProperty('--oq-wood-img', `url(${artUrl('wood')})`);
    root.style.setProperty('--oq-mat-img', `url(${artUrl('mat')})`);
    const v = createBoardView(host.current!, { onTap: (c) => tapRef.current(c) });
    setView(v);
    return () => {
      v.dispose();
      setView(null);
    };
  }, []);

  const setNames = (n: [string, string]) => {
    saveNames(n);
    setNamesState(n);
  };
  const setOpts = (o: Options) => {
    saveOptions(o);
    setOptsState(o);
  };
  const setMatch = (m: Match) => {
    saveMatch(m);
    setMatchState(m);
  };

  // Màn đầu: bày ván dở (nếu có) hoặc bàn mới cho đẹp mắt, chạm bàn chỉ để mở khoá âm thanh.
  useEffect(() => {
    if (phase !== 'home' || !view) return;
    tapRef.current = () => unlockAudio();
    view.setHighlight([], null, null);
    view.reset(match && !match.over ? match : newMatch(['', ''], opts));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ bày lại khi vào màn đầu
  }, [phase, view]);

  const start = () => {
    unlockAudio();
    // Ván sau đổi người đi trước.
    const first = match ? ((1 - match.first) as 0 | 1) : 0;
    setMatch(newMatch([names[0].trim(), names[1].trim()], opts, first));
    setPhase('match');
  };

  return (
    <div
      className="oq-root oq-mat fixed inset-0 overflow-hidden font-['Quicksand',sans-serif] font-semibold text-[color:var(--oq-carve)]"
      style={VARS}
    >
      <link rel="stylesheet" href={FONT_URL} precedence="default" />
      <style>{CSS}</style>
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {phase === 'home' && (
        <HomeScreen
          view={view}
          names={names}
          setNames={setNames}
          opts={opts}
          setOpts={setOpts}
          saved={match}
          onStart={start}
          onResume={() => {
            unlockAudio();
            setPhase('match');
          }}
          onGuide={() => setGuide(true)}
        />
      )}
      {phase === 'match' && view && match && (
        <MatchScreen
          view={view}
          match={match}
          setMatch={setMatch}
          tapRef={tapRef}
          onHome={() => setPhase('home')}
          onGuide={() => setGuide(true)}
          onRestart={start}
        />
      )}
      {guide && <Guide onClose={() => setGuide(false)} />}
      {phase === 'splash' && (
        <Splash onDone={() => setPhase(match && !match.over ? 'match' : 'home')} />
      )}
    </div>
  );
}
