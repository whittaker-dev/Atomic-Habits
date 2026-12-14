'use client';

import { useEffect, useRef, useState } from 'react';
import { BOT_NAME, botAction, botPick } from './bot';
import {
  act,
  cloneMatch,
  createMatch,
  pick,
  tick,
  viewFor,
  type Action,
  type Match,
  type SeatView,
} from './engine';
import { TableScreen } from './table';

// Chơi một mình với máy, chạy hết trên máy này, không cần mạng. Người ngồi ghế 0, máy ghế 1. Trận
// chạy y như ở chủ phòng online (engine.ts, tick theo đồng hồ), chỉ khác là ghế 1 do bot.ts quyết,
// sau một nhịp "đang tính…" cho giống người. F5 là bỏ ván.

const TICK_MS = 250;
/** Máy ngồi tính trong khoảng này (ms) trước mỗi nước, để người kịp thấy tới lượt ai. */
const THINK_MIN = 900;
const THINK_MAX = 2200;

export function SoloTable({ name, onExit }: { name: string; onExit: () => void }) {
  const matchRef = useRef<Match | null>(null);
  const [view, setView] = useState<SeatView | null>(null);

  const publish = (m: Match) => {
    matchRef.current = m;
    setView(viewFor(m, 0, Date.now()));
  };
  const apply = (fn: (m: Match, now: number) => boolean) => {
    const m = matchRef.current;
    if (!m) return;
    const next = cloneMatch(m);
    if (fn(next, Date.now())) publish(next);
  };
  const start = () => publish(createMatch([name, BOT_NAME], Math.random, Date.now()));

  useEffect(() => {
    start();
    const id = setInterval(() => {
      const m = matchRef.current;
      if (m && m.phase !== 'over' && Date.now() >= m.deadline)
        apply((next, now) => tick(next, now, Math.random));
    }, TICK_MS);
    return () => clearInterval(id);
    // Các hàm bên trong chỉ đọc ref nên không cần nằm trong danh sách phụ thuộc.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mỗi lần trận đổi: nếu máy cần chọn lá hoặc tới lượt máy nói, hẹn một nhịp rồi làm. Máy chỉ nhìn
  // bản đã che của ghế 1. Engine tự từ chối nước đã lỡ thời (vd hết giờ chọn lá trong lúc máy tính).
  useEffect(() => {
    const m = matchRef.current;
    const h = m?.hand;
    if (!m || !h) return;
    let move: ((next: Match, now: number) => boolean) | null = null;
    if (m.phase === 'pick' && h.picked[1] === null) {
      const index = botPick(h.cards[1], Math.random);
      move = (next, now) => pick(next, 1, index, now);
    } else {
      const action: Action | null = botAction(viewFor(m, 1, Date.now()), Math.random);
      if (action) move = (next, now) => act(next, 1, action, now);
    }
    if (!move) return;
    const t = setTimeout(() => apply(move), THINK_MIN + Math.random() * (THINK_MAX - THINK_MIN));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view?.seq]);

  if (!view) return null;
  return (
    <TableScreen
      view={view}
      code="Với máy"
      onPick={(index) => apply((m, now) => pick(m, 0, index, now))}
      onAct={(action) => apply((m, now) => act(m, 0, action, now))}
      onRematch={start}
      onLeave={onExit}
    />
  );
}
