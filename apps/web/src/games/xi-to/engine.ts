import { compare, evaluate, newDeck, shuffle, type Card, type HandValue } from './cards';

// Luật một trận Xì Tố hai người kèm khẩu súng ổ xoay. Dữ liệu thuần, chỉ chủ phòng chạy; khách nhận
// bản đã che bài (viewFor). Thời gian truyền vào dưới dạng `now` (ms) để test chạy không cần đồng hồ.
//
// Một ván:
//   1. Mỗi người góp tiền gà rồi nhận 2 lá úp, tự chọn 1 lá lật ngửa; lá còn lại là tẩy.
//   2. Vòng tố. Ai có bài ngửa lớn hơn thì nói trước: Không tố (khi chưa ai tố), Theo, Tố, Úp bỏ.
//   3. Chia thêm 1 lá ngửa mỗi người rồi tố tiếp, tới khi đủ 5 lá.
//   4. Lật tẩy so bài. Người thắng ăn tiền trên bàn; người thua phải bóp cò khẩu súng của mình.
// Úp bỏ thì chỉ mất tiền, không phải bóp cò. Hết tiền tới mức không góp nổi tiền gà cũng phải bóp
// cò, thoát thì được cấp lại vốn. Súng có 6 ổ, 1 viên; mỗi lần thoát ổ xoay sang ổ kế nên lần sau
// càng dễ trúng. Ai gục trước là thua cả trận.

export type Seat = 0 | 1;
export const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

export const START_CHIPS = 1000;
export const ANTE = 10;
export const CHAMBERS = 6;
/** Số lần tố tối đa mỗi vòng, tránh hai bên tố qua lại mãi. */
export const MAX_RAISES = 4;
export const PICK_MS = 20_000;
export const TURN_MS = 30_000;
/** Lật bài, chuyển tiền: để mọi người kịp nhìn trước khi sang bước sau. */
export const REVEAL_MS = 3500;
/** Đủ cho hoạt cảnh nâng súng, quay ổ, bóp cò và vài giây sau tiếng nổ hoặc tiếng tạch. */
export const ROULETTE_MS = 7000;

export type Gun = {
  /** Ổ có đạn, 0..5. Chỉ chủ phòng biết; khách nhận -1. */
  bullet: number;
  /** Số lần đã bóp mà thoát, cũng là ổ sẽ nằm dưới búa ở lần bóp tới. */
  pulls: number;
};

export type Player = {
  name: string;
  chips: number;
  gun: Gun;
  connected: boolean;
};

export type Action =
  | { k: 'check' }
  | { k: 'call' }
  | { k: 'fold' }
  /** `amount`: số tiền tố thêm, tính sau khi đã theo đủ. */
  | { k: 'raise'; amount: number };

export type Hand = {
  no: number;
  deck: Card[];
  /** Bài mỗi người. Sau bước chọn, lá đầu là tẩy, các lá sau ngửa theo thứ tự chia. */
  cards: [Card[], Card[]];
  /** Bước chọn: lá (0 hoặc 1) người đó muốn lật ngửa; null là chưa chọn. */
  picked: [number | null, number | null];
  /** Số lá mỗi người đang cầm, 2..5. */
  street: number;
  /** Tiền trên bàn từ các vòng trước, gồm cả tiền gà. */
  pot: number;
  /** Tiền mỗi người đã bỏ ra trong vòng tố này. */
  bets: [number, number];
  toAct: Seat;
  acted: [boolean, boolean];
  raises: number;
  lastRaise: number;
  /** Lời nói gần nhất của mỗi người để hiện bong bóng: "Tố 50", "Theo", "Úp"... */
  said: [string | null, string | null];
  folded: Seat | null;
  winner: Seat | null;
  /** Đã lật tẩy so bài (không phải thắng vì đối thủ úp). */
  showdown: boolean;
  /** Tiền người thắng ăn, để hiện chữ "+250". */
  won: number;
};

export type Roulette = {
  seat: Seat;
  /** Vì sao phải bóp: thua khi lật bài, hoặc hết tiền. */
  reason: 'lost' | 'broke';
  /** Ổ đang nằm dưới búa (1..6) để hiện "lần thứ mấy". */
  pull: number;
  bang: boolean;
};

export type Phase = 'pick' | 'bet' | 'reveal' | 'roulette' | 'over';

export type Match = {
  players: [Player, Player];
  phase: Phase;
  hand: Hand | null;
  roulette: Roulette | null;
  /** Hết hạn của bước hiện tại (ms theo đồng hồ chủ phòng). */
  deadline: number;
  /** Người thắng trận khi phase là 'over'. */
  winner: Seat | null;
  handNo: number;
  /** Tăng mỗi lần trạng thái đổi, để giao diện biết có gì mới cần diễn hoạt cảnh. */
  seq: number;
};

const newGun = (random: () => number): Gun => ({
  bullet: Math.floor(random() * CHAMBERS),
  pulls: 0,
});

export function createMatch(names: [string, string], random: () => number, now: number): Match {
  const m: Match = {
    players: [0, 1].map((i) => ({
      name: names[i]!,
      chips: START_CHIPS,
      gun: newGun(random),
      connected: true,
    })) as [Player, Player],
    phase: 'pick',
    hand: null,
    roulette: null,
    deadline: 0,
    winner: null,
    handNo: 0,
    seq: 0,
  };
  startHand(m, random, now);
  return m;
}

export const cloneMatch = (m: Match): Match => structuredClone(m);

/** Bắt đầu ván mới; ai không đủ tiền gà thì phải bóp cò trước. */
function startHand(m: Match, random: () => number, now: number) {
  const broke = ([0, 1] as Seat[]).find((s) => m.players[s].chips < ANTE);
  if (broke !== undefined) return pullTrigger(m, broke, 'broke', now);

  m.handNo++;
  const deck = shuffle(newDeck(), random);
  const hand: Hand = {
    no: m.handNo,
    deck,
    cards: [
      [deck.pop()!, deck.pop()!],
      [deck.pop()!, deck.pop()!],
    ],
    picked: [null, null],
    street: 2,
    pot: ANTE * 2,
    bets: [0, 0],
    toAct: 0,
    acted: [false, false],
    raises: 0,
    lastRaise: 0,
    said: [null, null],
    folded: null,
    winner: null,
    showdown: false,
    won: 0,
  };
  m.players[0].chips -= ANTE;
  m.players[1].chips -= ANTE;
  m.hand = hand;
  m.roulette = null;
  m.phase = 'pick';
  m.deadline = now + PICK_MS;
  m.seq++;
}

/** Chọn lá lật ngửa ở đầu ván. Trả về false nếu không hợp lệ (để chủ phòng bỏ qua tin nhắn). */
export function pick(m: Match, seat: Seat, index: number, now: number): boolean {
  const h = m.hand;
  if (m.phase !== 'pick' || !h || h.picked[seat] !== null || (index !== 0 && index !== 1))
    return false;
  h.picked[seat] = index;
  if (h.picked[0] !== null && h.picked[1] !== null) beginBetting(m, now);
  m.seq++;
  return true;
}

function beginBetting(m: Match, now: number) {
  const h = m.hand!;
  for (const s of [0, 1] as Seat[]) {
    const [a, b] = h.cards[s];
    // Lá chọn lật thành lá ngửa đầu tiên, lá còn lại là tẩy (đứng đầu mảng).
    h.cards[s] = h.picked[s] === 0 ? [b!, a!] : [a!, b!];
  }
  newRound(m, now);
}

/** Bài ngửa của một người (bỏ lá tẩy). */
export const upCards = (h: Hand, s: Seat) => h.cards[s].slice(1);

/** Ai đang có bài ngửa lớn hơn thì nói trước. */
export function leader(h: Hand): Seat {
  return compare(evaluate(upCards(h, 0)), evaluate(upCards(h, 1))) > 0 ? 0 : 1;
}

function newRound(m: Match, now: number) {
  const h = m.hand!;
  h.bets = [0, 0];
  h.acted = [false, false];
  h.raises = 0;
  h.lastRaise = 0;
  h.said = [null, null];
  // Một bên đã dồn hết tiền: không còn gì để tố, chia nốt rồi lật bài.
  if (m.players[0].chips === 0 || m.players[1].chips === 0) {
    while (h.street < 5) deal(h);
    return showdown(m, now);
  }
  h.toAct = leader(h);
  m.phase = 'bet';
  m.deadline = now + TURN_MS;
}

function deal(h: Hand) {
  h.cards[0].push(h.deck.pop()!);
  h.cards[1].push(h.deck.pop()!);
  h.street++;
}

export type Legal = {
  check: boolean;
  /** Số tiền phải bỏ ra để theo; 0 nếu không cần theo. */
  call: number;
  /** Khoảng tiền được tố thêm; raiseMax 0 là không được tố. */
  raiseMin: number;
  raiseMax: number;
  /** Vòng cuối được tố tất: raiseMax là toàn bộ số tiền còn đối đầu được. */
  allIn: boolean;
};

const NOTHING: Legal = { check: false, call: 0, raiseMin: 0, raiseMax: 0, allIn: false };

/** Những gì `seat` được làm lúc này. Tố bị chặn ở mức tiền trên bàn (trừ vòng cuối) và ở số tiền đối thủ
 * còn theo được, nên hai người không bao giờ cần chia tiền bàn phụ. */
/** Đủ để tính nước đi: cả trận ở chủ phòng lẫn bản đã che ở khách (giao diện dùng để bật/tắt nút). */
type LegalInput = {
  phase: Phase;
  hand: Pick<Hand, 'toAct' | 'bets' | 'street' | 'raises' | 'lastRaise' | 'pot'> | null;
  players: [Player, Player];
};

export function legal(m: LegalInput, seat: Seat): Legal {
  const h = m.hand;
  if (m.phase !== 'bet' || !h || h.toAct !== seat) return NOTHING;
  const o = other(seat);
  const stack = m.players[seat].chips;
  const toCall = h.bets[o] - h.bets[seat];
  const last = h.street === 5;
  let raiseMax = 0;
  let raiseMin = 0;
  if (h.raises < MAX_RAISES && stack > toCall && m.players[o].chips > 0) {
    const potAfterCall = h.pot + h.bets[0] + h.bets[1] + toCall;
    raiseMax = Math.min(last ? stack - toCall : potAfterCall, stack - toCall, m.players[o].chips);
    raiseMin = Math.min(raiseMax, Math.max(ANTE, h.lastRaise));
  }
  return { check: toCall === 0, call: toCall, raiseMin, raiseMax, allIn: last && raiseMax > 0 };
}

const money = (n: number) => n.toLocaleString('vi-VN');

export function act(m: Match, seat: Seat, a: Action, now: number): boolean {
  const h = m.hand;
  const L = legal(m, seat);
  if (!h || m.phase !== 'bet' || h.toAct !== seat) return false;
  const o = other(seat);
  const p = m.players[seat];
  if (a.k === 'fold') {
    h.said[seat] = 'Úp bỏ';
    h.folded = seat;
    m.seq++;
    return endHand(m, o, now);
  }
  if (a.k === 'check') {
    if (!L.check) return false;
    h.said[seat] = 'Không tố';
    h.acted[seat] = true;
  } else if (a.k === 'call') {
    if (L.call <= 0) return false;
    p.chips -= L.call;
    h.bets[seat] += L.call;
    h.said[seat] = `Theo ${money(L.call)}`;
    h.acted[seat] = true;
  } else {
    const amount = Math.round(a.amount);
    if (L.raiseMax <= 0 || amount < L.raiseMin || amount > L.raiseMax) return false;
    const put = L.call + amount;
    p.chips -= put;
    h.bets[seat] += put;
    h.raises++;
    h.lastRaise = amount;
    h.said[seat] =
      L.allIn && amount === L.raiseMax ? `Tố tất ${money(amount)}` : `Tố ${money(amount)}`;
    h.acted[seat] = true;
    h.acted[o] = false;
  }
  m.seq++;
  if (h.acted[0] && h.acted[1] && h.bets[0] === h.bets[1]) {
    h.pot += h.bets[0] + h.bets[1];
    h.bets = [0, 0];
    if (h.street >= 5) return showdown(m, now);
    deal(h);
    newRound(m, now);
    return true;
  }
  h.toAct = o;
  m.deadline = now + TURN_MS;
  return true;
}

function showdown(m: Match, now: number) {
  const h = m.hand!;
  h.showdown = true;
  const win: Seat = compare(evaluate(h.cards[0]), evaluate(h.cards[1])) > 0 ? 0 : 1;
  return endHand(m, win, now);
}

function endHand(m: Match, winner: Seat, now: number) {
  const h = m.hand!;
  h.pot += h.bets[0] + h.bets[1];
  h.bets = [0, 0];
  h.winner = winner;
  h.won = h.pot;
  m.players[winner].chips += h.pot;
  h.pot = 0;
  m.phase = 'reveal';
  m.deadline = now + REVEAL_MS;
  m.seq++;
  return true;
}

function pullTrigger(m: Match, seat: Seat, reason: Roulette['reason'], now: number) {
  const gun = m.players[seat].gun;
  m.roulette = { seat, reason, pull: gun.pulls + 1, bang: gun.pulls === gun.bullet };
  m.phase = 'roulette';
  m.deadline = now + ROULETTE_MS;
  m.seq++;
}

/**
 * Nhịp của chủ phòng: hết giờ thì tự làm thay (chọn lá đầu, Không tố hoặc Úp bỏ), hết thời gian xem
 * bài thì sang bóp cò hoặc ván mới. Trả về true nếu trạng thái đổi.
 */
export function tick(m: Match, now: number, random: () => number): boolean {
  if (m.phase === 'over' || now < m.deadline) return false;
  const h = m.hand;
  if (m.phase === 'pick' && h) {
    for (const s of [0, 1] as Seat[]) if (h.picked[s] === null) pick(m, s, 0, now);
    return true;
  }
  if (m.phase === 'bet' && h) {
    const s = h.toAct;
    return act(m, s, legal(m, s).check ? { k: 'check' } : { k: 'fold' }, now);
  }
  if (m.phase === 'reveal' && h) {
    // Thắng vì đối thủ úp thì không ai phải bóp cò; thua khi lật bài thì người thua bóp.
    if (h.showdown && h.winner !== null) pullTrigger(m, other(h.winner), 'lost', now);
    else startHand(m, random, now);
    return true;
  }
  if (m.phase === 'roulette' && m.roulette) {
    const r = m.roulette;
    if (r.bang) {
      m.phase = 'over';
      m.winner = other(r.seat);
      m.seq++;
      return true;
    }
    m.players[r.seat].gun.pulls++;
    if (r.reason === 'broke') m.players[r.seat].chips += START_CHIPS;
    startHand(m, random, now);
    return true;
  }
  return false;
}

/** Bộ hiện tại của một người: đủ bài nếu là mình (hoặc đã lật tẩy), chỉ bài ngửa nếu là đối thủ. */
export function handValue(cards: (Card | null)[]): HandValue | null {
  const known = cards.filter((c): c is Card => c !== null);
  return known.length ? evaluate(known) : null;
}

// ---------------------------------------------------------------------------
// Bản gửi cho từng người: che bài đối thủ, giấu bộ bài và ổ có đạn
// ---------------------------------------------------------------------------

export type SeatView = Omit<Match, 'hand' | 'players' | 'deadline'> & {
  you: Seat;
  players: [Player, Player];
  hand:
    | (Omit<Hand, 'deck' | 'cards'> & {
        cards: [(Card | null)[], (Card | null)[]];
        deckLeft: number;
      })
    | null;
  /** Số ms còn lại của bước hiện tại tính lúc gửi; máy nhận tự đếm lùi từ lúc nhận. */
  msLeft: number;
};

export function viewFor(m: Match, you: Seat, now: number): SeatView {
  const h = m.hand;
  const { deck, cards, ...rest } = h ?? ({} as Hand);
  const hidden = (s: Seat, i: number) => {
    if (s === you || !h) return false;
    // Lúc chọn lá thì chưa thấy gì của đối thủ; sau đó chỉ lá tẩy bị che, tới khi lật bài so.
    if (m.phase === 'pick') return true;
    return i === 0 && !h.showdown;
  };
  return {
    you,
    phase: m.phase,
    roulette: m.roulette,
    winner: m.winner,
    handNo: m.handNo,
    seq: m.seq,
    msLeft: Math.max(0, m.deadline - now),
    players: m.players.map((p) => ({ ...p, gun: { bullet: -1, pulls: p.gun.pulls } })) as [
      Player,
      Player,
    ],
    hand: h
      ? {
          ...rest,
          deckLeft: deck.length,
          cards: [0, 1].map((s) =>
            cards[s as Seat].map((c, i) => (hidden(s as Seat, i) ? null : c)),
          ) as [(Card | null)[], (Card | null)[]],
          // Đối thủ đang chọn lá nào là bí mật; chỉ cho biết đã chọn xong hay chưa.
          picked: h.picked.map((p, s) => (s === you || p === null ? p : -1)) as [
            number | null,
            number | null,
          ],
        }
      : null,
  };
}
