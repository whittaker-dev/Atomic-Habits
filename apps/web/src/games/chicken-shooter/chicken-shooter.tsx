'use client';

import { useEffect, useMemo, useState } from 'react';
import { cleanName, loadName, saveName } from '../bong-bong-bum/name';
import { NET_ERROR_TEXT, isValidCode, normalizeCode, type NetError } from '../bong-bong-bum/net';
import { unlockAudio } from './audio';
import { Battle, localDriver } from './battle';
import { CHAPTERS, newGame, type Carry, type Game, type GameEvent, type ShipId } from './engine';
import { Guide } from './guide';
import { OnlineRoom, type RoomMode } from './online';
import { Hangar, SpaceBackdrop } from './screens';
import { Splash } from './splash';
import { DEFS } from './sprites';
import { loadSave, writeSave, type Save } from './store';
import { CSS, FONT_URL } from './theme';

// Khung của Chicken Shooter: màn loading, hangar (chọn phi thuyền, chế độ), trận một mình, phòng chơi
// với bạn, Cẩm nang. Mở bằng link mời (?room=MÃ) thì vào thẳng chế độ chơi với bạn với mã điền sẵn.

/** Lỗi mạng theo đúng game này (phòng 2 người, không có bot). */
const ERRORS: Partial<Record<NetError, string>> = {
  full: 'Phòng đã đủ 2 người.',
  broker:
    'Không kết nối được máy môi giới để tạo hoặc vào phòng. Kiểm tra mạng rồi thử lại, hoặc chơi một mình trong lúc chờ.',
};

type Solo = { key: number; game: Game; start: number };

export function ChickenShooter() {
  const [ready, setReady] = useState(false);
  const [save, setSaveState] = useState<Save>({ ship: 'vang', unlocked: 1, best: 0, run: null });
  const [name, setName] = useState('');
  const [guide, setGuide] = useState(false);
  const [solo, setSolo] = useState<Solo | null>(null);
  const [room, setRoom] = useState<RoomMode | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [initialCode, setInitialCode] = useState('');

  useEffect(() => {
    setSaveState(loadSave());
    setName(loadName());
    const params = new URLSearchParams(window.location.search);
    const code = normalizeCode(params.get('room') ?? '');
    if (params.has('room')) window.history.replaceState(null, '', window.location.pathname);
    if (isValidCode(code)) setInitialCode(code);
  }, []);

  const setSave = (s: Save) => {
    writeSave(s);
    setSaveState(s);
  };
  const setShip = (ship: ShipId) => setSave({ ...save, ship });

  const startSolo = (chapter: number, carry?: Carry, ship = save.ship) => {
    unlockAudio();
    const n = cleanName(name).trim() || 'Bạn';
    const game = newGame({
      seed: (Math.random() * 2 ** 31) | 0,
      players: [{ seat: 0, name: n, ship }],
      chapter,
      carry: [carry],
    });
    // Lưu ngay đầu chương: thoát giữa chừng thì lần sau chơi tiếp từ đầu chương này.
    const p = game.players[0]!;
    setSave({
      ...save,
      ship,
      run: {
        chapter,
        ship,
        carry: {
          lives: p.lives,
          weapon: p.weapon,
          level: p.level,
          missiles: p.missiles,
          corn: p.corn,
          score: p.score,
        },
      },
    });
    setSolo({ key: Date.now(), game, start: chapter });
  };

  const onSoloEvents = (events: GameEvent[], game: Game) => {
    for (const e of events) {
      if (e.k !== 'clear' && e.k !== 'over' && e.k !== 'won') continue;
      const p = game.players[0]!;
      const cur = loadSave();
      const best = Math.max(cur.best, p.score);
      if (e.k === 'clear') {
        const next = Math.min(CHAPTERS, e.chapter + 1);
        setSave({
          ...cur,
          best,
          unlocked: Math.max(cur.unlocked, next),
          run: {
            chapter: next,
            ship: p.ship,
            carry: {
              lives: p.lives,
              weapon: p.weapon,
              level: p.level,
              missiles: p.missiles,
              corn: p.corn,
              score: p.score,
            },
          },
        });
      } else
        setSave({ ...cur, best, unlocked: e.k === 'won' ? CHAPTERS : cur.unlocked, run: null });
    }
  };

  const driver = useMemo(() => (solo ? localDriver(solo.game) : null), [solo]);

  return (
    <div className="cs-root fixed inset-0 overflow-y-auto">
      <link rel="stylesheet" href={FONT_URL} precedence="default" />
      <style>{CSS}</style>
      {/* Nền vũ trụ cho hangar và phòng chờ; trong trận, canvas phủ kín lên trên. */}
      <SpaceBackdrop />
      {/* Bộ hình SVG dùng chung cho mọi biểu tượng trên giao diện (<use href="#...">). */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute' }}
        aria-hidden
        dangerouslySetInnerHTML={{ __html: `<defs>${DEFS}</defs>` }}
      />
      {!ready ? (
        <Splash onDone={() => setReady(true)} />
      ) : room ? (
        <OnlineRoom
          mode={room}
          name={cleanName(name).trim()}
          ship={save.ship}
          setShip={setShip}
          onExit={(e) => {
            setRoom(null);
            setNotice(e ? (ERRORS[e] ?? NET_ERROR_TEXT[e]) : null);
          }}
        />
      ) : solo && driver ? (
        <Battle
          key={solo.key}
          driver={driver}
          seat={0}
          online={false}
          onEvents={onSoloEvents}
          onExit={() => setSolo(null)}
          onAgain={() => startSolo(solo.start)}
        />
      ) : (
        <Hangar
          save={save}
          setShip={setShip}
          name={name}
          setName={(n) => setName(cleanName(n))}
          notice={notice}
          initialCode={initialCode}
          onSolo={(c) => startSolo(c)}
          onResume={() => save.run && startSolo(save.run.chapter, save.run.carry, save.run.ship)}
          onHost={() => {
            unlockAudio();
            saveName(cleanName(name).trim());
            setNotice(null);
            setRoom({ kind: 'host' });
          }}
          onJoin={(code) => {
            unlockAudio();
            saveName(cleanName(name).trim());
            setNotice(null);
            setRoom({ kind: 'join', code });
          }}
          onGuide={() => setGuide(true)}
        />
      )}
      {guide && <Guide onClose={() => setGuide(false)} />}
    </div>
  );
}
