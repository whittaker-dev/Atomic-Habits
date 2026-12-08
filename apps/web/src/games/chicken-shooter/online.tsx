'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  clientToken,
  hostRoom,
  joinRoom,
  type ClientRoom,
  type HostRoom,
  type NetError,
} from '../bong-bong-bum/net';
import { Battle, localDriver, type Driver } from './battle';
import {
  H,
  SHIPS,
  SPAWN_Y,
  W,
  newGame,
  retire,
  type Game,
  type GameEvent,
  type Input,
  type PlayerSetup,
  type ShipId,
} from './engine';
import {
  INTERP_DELAY_MS,
  PREFIX,
  PROTOCOL,
  ROOM_PATH,
  SNAP_EVERY,
  decode,
  encode,
  interpolate,
  sanitizeInput,
  type Lobby,
  type ToClient,
  type ToHost,
} from './net';
import { LobbyScreen } from './screens';

// Phòng chơi với bạn: hai người hai máy cùng bắn một chiến dịch. Chủ phòng chạy trận thật trên máy
// mình (luật trong engine.ts), nhận vị trí ngón tay của khách và gửi ảnh chụp 20 lần mỗi giây. Khách
// vẽ trận bằng cách nội suy giữa hai ảnh chụp gần nhất, còn phi thuyền của chính mình thì vẽ theo tay
// ngay lập tức (đoán trước), nên điều khiển không bị trễ dù mạng chậm.
// Chủ phòng tải lại trang thì phòng đóng (giống Sơn Lãnh Địa): trận bắn nhanh, giữ lại không đáng.

export type RoomMode = { kind: 'host' } | { kind: 'join'; code: string };

export function OnlineRoom({
  mode,
  name,
  ship,
  setShip,
  onExit,
}: {
  mode: RoomMode;
  name: string;
  ship: ShipId;
  setShip: (s: ShipId) => void;
  onExit: (error?: NetError) => void;
}) {
  return mode.kind === 'host' ? (
    <HostSide name={name} ship={ship} setShip={setShip} onExit={onExit} />
  ) : (
    <GuestSide code={mode.code} name={name} ship={ship} setShip={setShip} onExit={onExit} />
  );
}

// ---------------------------------------------------------------------------- chủ phòng

function HostSide({
  name,
  ship,
  setShip,
  onExit,
}: {
  name: string;
  ship: ShipId;
  setShip: (s: ShipId) => void;
  onExit: (error?: NetError) => void;
}) {
  const room = useRef<HostRoom<ToClient> | null>(null);
  const [code, setCode] = useState('');
  const [lobby, setLobby] = useState<Lobby>({
    seats: [{ name, ship, connected: true }],
    chapter: 1,
  });
  const lobbyRef = useRef(lobby);
  lobbyRef.current = lobby;
  const guest = useRef<{
    conn: string | null;
    token: string | null;
    input: Input;
    m: number;
    lastM: number;
  }>({
    conn: null,
    token: null,
    input: { tx: W * 0.65, ty: SPAWN_Y, missile: false },
    m: 0,
    lastM: 0,
  });
  const [game, setGame] = useState<Game | null>(null);
  const gameRef = useRef(game);
  gameRef.current = game;
  const [notice, setNotice] = useState<string | null>(null);
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  const publish = (l: Lobby) => {
    setLobby(l);
    room.current?.broadcast({ t: 'lobby', lobby: l });
  };

  useEffect(() => {
    let cancelled = false;
    // Mở phòng sau một nhịp: chế độ phát triển của React gắn rồi gỡ hiệu ứng ngay một lần, mở luôn thì
    // tốn một mã phòng bỏ đi.
    const open = () =>
      void hostRoom<ToHost, ToClient>(
        {
          onJoin: (conn, hello) => {
            const r = room.current;
            if (!r) return;
            if (hello.protocol !== PROTOCOL)
              return r.kick(conn, { t: 'reject', reason: 'version' });
            const g = guest.current;
            if (g.conn && g.token !== hello.token)
              return r.kick(conn, { t: 'reject', reason: 'full' });
            if (g.conn && g.conn !== conn) r.drop(g.conn);
            guest.current = { ...g, conn, token: hello.token };
            const l = lobbyRef.current;
            // Hai người cùng một phi thuyền thì khó nhận ra ai với ai: khách trùng màu chủ phòng thì
            // được đổi sang màu khác (vẫn tự chọn lại được trong phòng chờ).
            const host = l.seats[0]!;
            const want: ShipId =
              SHIPS[hello.ship] && SHIPS[hello.ship].unlock === 0 ? hello.ship : 'xanh';
            const ship: ShipId = want === host.ship ? (host.ship === 'xanh' ? 'do' : 'xanh') : want;
            const seats = [host, { name: String(hello.name).slice(0, 16), ship, connected: true }];
            r.send(conn, { t: 'welcome', seat: 1 });
            publish({ ...l, seats });
            setNotice(null);
          },
          onMessage: (conn, msg) => {
            if (conn !== guest.current.conn) return;
            if (msg.t === 'ship' && SHIPS[msg.ship] && SHIPS[msg.ship].unlock === 0) {
              const l = lobbyRef.current;
              if (l.seats[1])
                publish({ ...l, seats: [l.seats[0]!, { ...l.seats[1], ship: msg.ship }] });
            } else if (msg.t === 'input') {
              const i = sanitizeInput(msg);
              guest.current.input = { tx: i.tx, ty: i.ty, missile: false };
              guest.current.m = i.m;
            }
          },
          onLeave: (conn) => {
            if (conn !== guest.current.conn) return;
            guest.current.conn = null;
            // Vào lại giữa trận thì khách về phòng chờ chứ không nhập lại trận này, nên phi thuyền của
            // khách rút khỏi màn luôn thay vì đứng yên bắn hộ chủ phòng.
            if (gameRef.current) retire(gameRef.current, 1);
            const l = lobbyRef.current;
            if (l.seats[1])
              publish({ ...l, seats: [l.seats[0]!, { ...l.seats[1], connected: false }] });
            setNotice('Bạn kia đã rời phòng.');
          },
          onError: () => setNotice('Mất kết nối máy môi giới, bạn mới tạm thời chưa vào được.'),
        },
        undefined,
        PREFIX,
      )
        .then((r) => {
          if (cancelled) return r.close();
          room.current = r;
          setCode(r.code);
        })
        .catch((e: NetError) => !cancelled && onExitRef.current(e));
    const timer = setTimeout(open, 0);
    const bye = () => room.current?.release();
    window.addEventListener('pagehide', bye);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener('pagehide', bye);
      room.current?.close();
      room.current = null;
    };
  }, []);

  // Phi thuyền của chủ phòng đổi theo lựa chọn trong phòng chờ.
  useEffect(() => {
    const l = lobbyRef.current;
    if (l.seats[0]!.ship !== ship)
      publish({ ...l, seats: [{ ...l.seats[0]!, ship }, ...l.seats.slice(1)] });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo phi thuyền
  }, [ship]);

  const start = () => {
    const l = lobbyRef.current;
    if (l.seats.length < 2) return;
    const players: PlayerSetup[] = l.seats.map((s, i) => ({ seat: i, name: s.name, ship: s.ship }));
    const seed = (Math.random() * 2 ** 31) | 0;
    guest.current.lastM = guest.current.m;
    room.current?.broadcast({ t: 'start', seed, chapter: 1, players });
    setGame(newGame({ seed, players }));
  };

  const driver = useMemo<Driver | null>(() => {
    if (!game) return null;
    let ticks = 0;
    let pending: GameEvent[] = [];
    const guestInput = () => {
      const g = guest.current;
      const fire = g.m > g.lastM;
      g.lastM = g.m;
      return [{ ...g.input, missile: fire }];
    };
    return localDriver(game, guestInput, (ev) => {
      pending.push(...ev);
      if (++ticks % SNAP_EVERY) return;
      const conn = guest.current.conn;
      if (conn) room.current?.send(conn, { t: 'snap', s: encode(game), ev: pending });
      pending = [];
    });
  }, [game]);

  if (game && driver)
    return (
      <Battle
        driver={driver}
        seat={0}
        online
        exitLabel="Về phòng chờ"
        notice={notice}
        onExit={() => {
          setGame(null);
          publish(lobbyRef.current);
        }}
      />
    );
  return (
    <LobbyScreen
      lobby={lobby}
      seat={0}
      code={code}
      link={code ? `${window.location.origin}${ROOM_PATH}?room=${code}` : ''}
      isHost
      setShip={setShip}
      onStart={start}
      onLeave={() => onExit()}
    />
  );
}

// ---------------------------------------------------------------------------- khách

type Frame = { game: Game; at: number };

function GuestSide({
  code,
  name,
  ship,
  setShip,
  onExit,
}: {
  code: string;
  name: string;
  ship: ShipId;
  setShip: (s: ShipId) => void;
  onExit: (error?: NetError) => void;
}) {
  const client = useRef<ClientRoom<ToHost> | null>(null);
  const [seat, setSeat] = useState(1);
  const [lobby, setLobby] = useState<Lobby | null>(null);
  const [started, setStarted] = useState<number | null>(null);
  const frames = useRef<Frame[]>([]);
  const inbox = useRef<GameEvent[]>([]);
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  useEffect(() => {
    let cancelled = false;
    // Nối sau một nhịp, như Nhà Mình: chế độ phát triển của React gắn rồi gỡ hiệu ứng ngay một lần, nối
    // luôn thì hai kết nối cùng mã khách tới chủ phòng theo thứ tự bất kỳ và kết nối thật có thể bị ngắt.
    const connect = () =>
      void joinRoom<ToHost, ToClient>(
        code,
        { t: 'hello', name, ship, token: clientToken(), protocol: PROTOCOL },
        {
          onMessage: (msg) => {
            if (msg.t === 'welcome') setSeat(msg.seat);
            else if (msg.t === 'reject') {
              cancelled = true;
              onExitRef.current(msg.reason === 'full' ? 'full' : 'version');
            } else if (msg.t === 'lobby') {
              // Chủ phòng chỉ gửi phòng chờ lúc có người vào hoặc lúc trận đã xong: về phòng chờ.
              setLobby(msg.lobby);
              setStarted(null);
            } else if (msg.t === 'start') {
              frames.current = [];
              inbox.current = [];
              setStarted(msg.seed);
            } else if (msg.t === 'snap') {
              frames.current.push({ game: decode(msg.s), at: performance.now() });
              if (frames.current.length > 8) frames.current.shift();
              inbox.current.push(...msg.ev);
            }
          },
          onClose: (e) => !cancelled && onExitRef.current(e),
        },
        PREFIX,
      )
        .then((c) => {
          if (cancelled) return c.close();
          client.current = c;
        })
        .catch((e: NetError) => !cancelled && onExitRef.current(e));
    const timer = setTimeout(connect, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      client.current?.close();
      client.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nối một lần cho mỗi mã phòng
  }, [code]);

  useEffect(() => {
    client.current?.send({ t: 'ship', ship });
  }, [ship]);

  const driver = useMemo<Driver | null>(() => {
    if (started === null) return null;
    let sent = 0;
    let missiles = 0;
    const own = { x: W * 0.65, y: SPAWN_Y, init: false };
    let lastShown: Game | null = null;
    return {
      tick: (dt, input) => {
        if (input.missile) missiles++;
        const now = performance.now();
        // Gửi tay lên chủ phòng ~30 lần mỗi giây (và ngay khi vừa bấm tên lửa).
        if (now - sent > 33 || input.missile) {
          sent = now;
          client.current?.send({ t: 'input', tx: input.tx, ty: input.ty, m: missiles });
        }
        const list = frames.current;
        const at = now - INTERP_DELAY_MS;
        let game: Game | null = list.at(-1)?.game ?? null;
        for (let i = list.length - 1; i > 0; i--) {
          const a = list[i - 1]!;
          const b = list[i]!;
          if (a.at <= at && at <= b.at) {
            game = interpolate(a.game, b.game, (at - a.at) / Math.max(1, b.at - a.at));
            break;
          }
        }
        // Đoán trước phi thuyền của mình: đi về phía tay với đúng tốc độ phi thuyền.
        const me = game?.players.find((p) => p.seat === seat);
        if (me) {
          if (!own.init || !me.alive) {
            own.x = me.x;
            own.y = me.y;
            own.init = me.alive;
          } else {
            const dx = input.tx - own.x;
            const dy = input.ty - own.y;
            const d = Math.hypot(dx, dy);
            const max = SHIPS[me.ship].speed * dt;
            if (d <= max) {
              own.x = input.tx;
              own.y = input.ty;
            } else {
              own.x += (dx / d) * max;
              own.y += (dy / d) * max;
            }
          }
        }
        const events = inbox.current;
        inbox.current = [];
        if (game) lastShown = game;
        return { game: game ?? lastShown ?? placeholder(), events };
      },
      own: () => (own.init ? { x: own.x, y: own.y } : null),
    };
  }, [started, seat]);

  if (driver)
    return (
      <Battle
        driver={driver}
        seat={seat}
        online
        exitLabel="Rời phòng"
        onExit={() => {
          client.current?.close();
          onExit();
        }}
      />
    );
  return (
    <LobbyScreen
      lobby={lobby}
      seat={seat}
      code={code}
      link=""
      isHost={false}
      setShip={setShip}
      onStart={() => {}}
      onLeave={() => {
        client.current?.close();
        onExit();
      }}
    />
  );
}

/** Trận rỗng để vẽ nền trong nửa giây đầu, khi ảnh chụp đầu tiên chưa về. */
const placeholder = () => newGame({ seed: 1, players: [] });
