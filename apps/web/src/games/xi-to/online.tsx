'use client';

import { useEffect, useRef, useState } from 'react';
import {
  clientToken,
  hostRoom,
  joinRoom,
  roomLink,
  type ClientRoom,
  type HostRoom,
  type NetError,
} from '../bong-bong-bum/net';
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
import {
  HEARTBEAT_MS,
  HEARTBEAT_TIMEOUT,
  PREFIX,
  PROTOCOL,
  ROOM_PATH,
  type ToClient,
  type ToHost,
} from './net';
import { LobbyScreen } from './screens';
import { TableScreen } from './table';

// Phòng online của Xì Tố. Chủ phòng ngồi ghế 0, giữ trận (engine.ts), xáo bài, đếm giờ và chạy
// tick: hết giờ thì làm thay người chậm tay, hết lúc xem bài thì đưa súng cho người thua. Khách gửi
// lựa chọn của mình rồi nhận lại bản đã che (viewFor). F5 không mất bàn: chủ phòng mở lại đúng mã và
// đúng trận, khách tự vào lại đúng ghế nhờ mã tab (clientToken).

export type OnlineMode =
  | { kind: 'host'; resume?: RoomSave }
  | { kind: 'join'; code: string; resume?: RoomSave };
type Status = 'connecting' | 'lobby' | 'game';

/** Bàn đang ngồi, lưu trong sessionStorage lúc trang sắp tải lại hoặc bị ẩn. */
export type RoomSave = {
  code: string;
  host?: { epoch: number; names: [string, string]; guestToken: string | null; match: Match | null };
};
const SAVE_KEY = 'xito.room';

export function loadRoomSave(): RoomSave | null {
  try {
    const raw = sessionStorage.getItem(SAVE_KEY);
    return raw ? (JSON.parse(raw) as RoomSave) : null;
  } catch {
    return null;
  }
}

function writeRoomSave(save: RoomSave | null) {
  try {
    if (save) sessionStorage.setItem(SAVE_KEY, JSON.stringify(save));
    else sessionStorage.removeItem(SAVE_KEY);
  } catch {
    // Không lưu được thì F5 rời bàn như bình thường.
  }
}

/** Khách rớt kết nối trong phòng chờ: giữ ghế chừng này (có thể chỉ là F5) rồi mới trả ghế. */
const SEAT_GRACE_MS = 15_000;
const RECONNECT_MS = 30_000;
const RETRY_MS = 1500;
const TICK_MS = 250;

/** Nhịp chạy nền bằng Web Worker: tab nền bị trình duyệt hãm setInterval, Worker thì không. */
function startTicker(onTick: () => void, ms: number): () => void {
  try {
    const url = URL.createObjectURL(
      new Blob([`setInterval(() => postMessage(0), ${ms});`], { type: 'text/javascript' }),
    );
    const worker = new Worker(url);
    worker.onmessage = onTick;
    return () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };
  } catch {
    const id = setInterval(onTick, ms);
    return () => clearInterval(id);
  }
}

export function OnlineRoom({
  mode,
  name,
  onExit,
}: {
  mode: OnlineMode;
  name: string;
  onExit: (error?: NetError) => void;
}) {
  const isHost = mode.kind === 'host';
  const saved = mode.resume?.host;
  const [status, setStatus] = useState<Status>('connecting');
  const [code, setCode] = useState(mode.kind === 'join' ? mode.code : (mode.resume?.code ?? ''));
  const [names, setNames] = useState<[string, string]>(saved?.names ?? [name, '']);
  const [view, setView] = useState<SeatView | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [link, setLink] = useState('');

  const hostRef = useRef<HostRoom<ToClient> | null>(null);
  const clientRef = useRef<ClientRoom<ToHost> | null>(null);
  const namesRef = useRef(names);
  const matchRef = useRef<Match | null>(saved?.match ?? null);
  /** Chủ phòng: mã tab và kết nối hiện tại của khách. */
  const guestToken = useRef<string | null>(saved?.guestToken ?? null);
  const guestConn = useRef<string | null>(null);
  const lastSeen = useRef(new Map<string, number>());
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  useEffect(() => {
    if (code) setLink(roomLink(code, ROOM_PATH));
  }, [code]);

  const flash = (text: string) => {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? null : t)), 2600);
  };

  // ------------------------------------------------------------------ chủ phòng

  const publishNames = (next: [string, string]) => {
    namesRef.current = next;
    setNames(next);
    hostRef.current?.broadcast({ t: 'lobby', names: next });
  };
  /** Gửi trận cho cả hai: mình xem bản của ghế 0, khách nhận bản của ghế 1. */
  const publishMatch = () => {
    const m = matchRef.current;
    if (!m) return;
    const now = Date.now();
    setView(viewFor(m, 0, now));
    if (guestConn.current)
      hostRef.current?.send(guestConn.current, { t: 'state', view: viewFor(m, 1, now) });
  };
  const applyMatch = (fn: (m: Match, now: number) => boolean) => {
    const m = matchRef.current;
    if (!m) return;
    const next = cloneMatch(m);
    if (fn(next, Date.now())) {
      matchRef.current = next;
      publishMatch();
    }
  };
  const setGuestConnected = (connected: boolean) =>
    applyMatch((m) => {
      m.players[1].connected = connected;
      m.seq++;
      return true;
    });

  const start = () => {
    matchRef.current = createMatch(namesRef.current, Math.random, Date.now());
    setStatus('game');
    publishMatch();
  };

  const leaveGuest = () => {
    const who = namesRef.current[1];
    guestConn.current = null;
    if (matchRef.current && matchRef.current.phase !== 'over') {
      // Giữa trận: giữ ghế, hết giờ thì máy chủ tự làm thay (Không tố / Úp bỏ) tới khi họ quay lại.
      setGuestConnected(false);
      flash(`${who} mất kết nối — đang chờ quay lại.`);
      return;
    }
    guestToken.current = null;
    matchRef.current = null;
    setView(null);
    setStatus('lobby');
    publishNames([namesRef.current[0], '']);
    flash(`${who} đã rời bàn.`);
  };

  useEffect(() => {
    if (!isHost) return;
    let cancelled = false;
    const resume = mode.resume;
    const timer = setTimeout(
      () =>
        hostRoom<ToHost, ToClient>(
          {
            onJoin: (connId, hello) => {
              const room = hostRef.current;
              if (!room) return;
              lastSeen.current.set(connId, Date.now());
              if (hello.protocol !== PROTOCOL)
                return room.kick(connId, { t: 'reject', reason: 'version' });
              if (guestToken.current && guestToken.current === hello.token) {
                // Cùng tab vào lại (F5 hoặc rớt mạng): trả lại ghế, kể cả giữa trận.
                const old = guestConn.current;
                if (old && old !== connId) room.drop(old);
                guestConn.current = connId;
                room.send(connId, { t: 'welcome' });
                room.send(connId, { t: 'lobby', names: namesRef.current });
                if (matchRef.current) setGuestConnected(true);
                return;
              }
              if (guestToken.current) {
                const busy = matchRef.current ? 'started' : 'full';
                return room.kick(connId, { t: 'reject', reason: busy });
              }
              guestToken.current = hello.token;
              guestConn.current = connId;
              room.send(connId, { t: 'welcome' });
              publishNames([namesRef.current[0], hello.name]);
              flash(`${hello.name} đã ngồi vào bàn.`);
            },
            onMessage: (connId, msg) => {
              lastSeen.current.set(connId, Date.now());
              if (connId !== guestConn.current) return;
              if (msg.t === 'pick') applyMatch((m, now) => pick(m, 1, msg.index, now));
              else if (msg.t === 'act') applyMatch((m, now) => act(m, 1, msg.action, now));
            },
            onLeave: (connId) => {
              lastSeen.current.delete(connId);
              if (connId !== guestConn.current) return;
              guestConn.current = null;
              if (matchRef.current) return leaveGuest();
              // Phòng chờ: có thể chỉ là F5, giữ ghế một lúc.
              const token = guestToken.current;
              setTimeout(() => {
                if (hostRef.current && guestToken.current === token && !guestConn.current)
                  leaveGuest();
              }, SEAT_GRACE_MS);
            },
            onError: () => flash('Mất kết nối máy môi giới — người mới tạm thời chưa vào được.'),
          },
          resume?.host ? { code: resume.code, epoch: resume.host.epoch } : undefined,
          PREFIX,
        )
          .then((room) => {
            // Lần mở bị huỷ (React chạy effect hai lần ở chế độ dev): nhả mã ngay.
            if (cancelled) return resume ? room.release() : room.close();
            hostRef.current = room;
            setCode(room.code);
            if (resume?.host) flash('Đã mở lại bàn — chờ bạn nối lại.');
            if (matchRef.current) {
              setStatus('game');
              publishMatch();
            } else {
              publishNames(namesRef.current);
              setStatus('lobby');
            }
          })
          .catch((e: NetError) => !cancelled && onExitRef.current(e)),
      0,
    );

    let lastPing = 0;
    const stopTicker = startTicker(() => {
      const now = Date.now();
      // Luật chạy theo đồng hồ chủ phòng: hết giờ, hết lúc xem bài, xong màn bóp cò.
      const m = matchRef.current;
      if (m && m.phase !== 'over' && now >= m.deadline)
        applyMatch((next, t) => tick(next, t, Math.random));
      if (now - lastPing < HEARTBEAT_MS) return;
      lastPing = now;
      hostRef.current?.broadcast({ t: 'ping' });
      const c = guestConn.current;
      const seen = c ? lastSeen.current.get(c) : undefined;
      if (c && seen !== undefined && now - seen > HEARTBEAT_TIMEOUT) {
        hostRef.current?.drop(c);
        lastSeen.current.delete(c);
        leaveGuest();
      }
    }, TICK_MS);

    const save = () => {
      const room = hostRef.current;
      if (!room) return;
      writeRoomSave({
        code: room.code,
        host: {
          epoch: room.epoch,
          names: namesRef.current,
          guestToken: guestToken.current,
          match: matchRef.current,
        },
      });
    };
    const onHidden = () => document.visibilityState === 'hidden' && save();
    const release = () => {
      save();
      hostRef.current?.release();
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', release);
    return () => {
      clearTimeout(timer);
      cancelled = true;
      stopTicker();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', release);
      // Rời bàn thật (bấm Rời bàn, sang trang khác): bỏ bản lưu. F5 không chạy tới đây.
      writeRoomSave(null);
      hostRef.current?.close();
      hostRef.current = null;
    };
    // Các hàm bên trong chỉ đọc ref nên không cần nằm trong danh sách phụ thuộc.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost]);

  // ------------------------------------------------------------------ khách

  useEffect(() => {
    if (mode.kind !== 'join') return;
    const roomCode = mode.code;
    let cancelled = false;
    const hello = { t: 'hello' as const, name, token: clientToken(), protocol: PROTOCOL };
    let lastHeard = Date.now();
    let deadline = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;

    /** Rớt khỏi chủ phòng: thử nối lại một lúc (chủ phòng có thể chỉ đang F5) rồi mới chịu thua. */
    const lost = (e: NetError) => {
      if (cancelled) return;
      clientRef.current = null;
      const giveUp = e !== 'lost' && e !== 'notFound' && e !== 'broker';
      if (giveUp || (deadline && Date.now() > deadline)) {
        cancelled = true;
        return onExitRef.current(deadline ? 'lost' : e);
      }
      if (!deadline) {
        deadline = Date.now() + RECONNECT_MS;
        flash('Mất kết nối — đang nối lại…');
      }
      retry = setTimeout(connect, RETRY_MS);
    };

    const connect = () =>
      joinRoom<ToHost, ToClient>(
        roomCode,
        hello,
        {
          onMessage: (msg) => {
            lastHeard = Date.now();
            switch (msg.t) {
              case 'reject':
                cancelled = true;
                onExitRef.current(msg.reason);
                break;
              case 'lobby':
                namesRef.current = msg.names;
                setNames(msg.names);
                // Khách vừa nối lại giữa trận cũng nhận 'lobby' trước 'state': không quay về phòng chờ.
                setStatus((s) => (s === 'game' ? s : 'lobby'));
                break;
              case 'state':
                setView(msg.view);
                setStatus('game');
                break;
              case 'welcome':
              case 'closed':
              case 'ping':
                break;
            }
          },
          onClose: lost,
        },
        PREFIX,
      )
        .then((room) => {
          if (cancelled) return room.close();
          clientRef.current = room;
          lastHeard = Date.now();
          if (deadline) flash('Đã nối lại.');
          deadline = 0;
        })
        .catch((e: NetError) => (deadline ? lost(e) : !cancelled && onExitRef.current(e)));

    // Nối ở nhịp sau: chế độ dev của React chạy effect hai lần, hai kết nối cùng mã tab làm chủ
    // phòng tưởng là "vào lại" rồi cắt nhầm kết nối còn sống.
    const timer = setTimeout(connect, 0);
    const stopHeartbeat = startTicker(() => {
      const room = clientRef.current;
      if (!room || cancelled) return;
      if (Date.now() - lastHeard > HEARTBEAT_TIMEOUT) {
        room.close();
        lost('lost');
        return;
      }
      room.send({ t: 'ping' });
    }, HEARTBEAT_MS);
    const save = () => writeRoomSave({ code: roomCode });
    const onHidden = () => document.visibilityState === 'hidden' && save();
    const leave = () => {
      save();
      clientRef.current?.close();
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', leave);
    return () => {
      clearTimeout(timer);
      clearTimeout(retry);
      cancelled = true;
      stopHeartbeat();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', leave);
      writeRoomSave(null);
      clientRef.current?.close();
      clientRef.current = null;
    };
    // Chỉ nối một lần khi mở phòng.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // ------------------------------------------------------------------ hiển thị

  const onPick = (index: number) => {
    if (isHost) applyMatch((m, now) => pick(m, 0, index, now));
    else clientRef.current?.send({ t: 'pick', index });
  };
  const onAct = (action: Action) => {
    if (isHost) applyMatch((m, now) => act(m, 0, action, now));
    else clientRef.current?.send({ t: 'act', action });
  };

  return (
    <>
      {status === 'connecting' && (
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-[color:var(--xt-line)] border-t-[color:var(--xt-amber)]" />
          <p className="xt-display text-2xl">
            {isHost ? 'Đang dọn bàn…' : `Đang vào bàn ${code}…`}
          </p>
        </div>
      )}
      {status === 'lobby' && (
        <LobbyScreen code={code} link={link} names={names} isHost={isHost} onStart={start} />
      )}
      {status === 'game' && view && (
        <TableScreen
          view={view}
          code={code}
          onPick={onPick}
          onAct={onAct}
          onRematch={isHost ? start : undefined}
          onLeave={() => onExit()}
        />
      )}
      {toast && (
        <p
          role="status"
          className="fixed inset-x-4 top-16 z-50 mx-auto max-w-sm rounded-lg bg-[color:var(--xt-cream)] px-4 py-2.5 text-center text-sm font-bold text-[color:var(--xt-night)] shadow-[0_10px_24px_-8px_rgb(0_0_0/0.7)]"
        >
          {toast}
        </p>
      )}
    </>
  );
}
