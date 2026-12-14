import { compare, evaluate, newDeck, shuffle, type Card } from './cards';
import { ANTE, CHAMBERS, legal, other, type Action, type SeatView } from './engine';

// Máy chơi Xì Tố. Máy chỉ nhìn bản đã che (viewFor) như một người ngồi bàn thật: bài của mình, bài
// ngửa của đối thủ, tiền và số lần mỗi bên đã bóp cò. Máy không thấy lá tẩy đối thủ, bộ bài hay ổ có đạn.
//
// Mỗi nước: chia thử phần bài còn thiếu vài trăm lần để ước lượng khả năng thắng khi lật bài, rồi
// so với cái giá phải trả. Giá đó gồm tiền phải theo và khẩu súng: thua khi lật bài là phải bóp cò,
// nên súng mình càng gần viên đạn thì càng dễ úp; súng đối thủ càng gần viên đạn thì càng muốn ép
// tới lật bài.

export const BOT_NAME = 'Chín Ngón';

/** Số lần chia thử mỗi nước: đủ để ước lượng lệch chừng vài phần trăm, vẫn tính xong trong tích tắc. */
const SIMS = 300;
/** Tỉ lệ tố tháu khi được Không tố, để người chơi không đọc được máy chỉ tố khi có bài. */
const BLUFF = 0.08;

const key = (c: Card) => c.rank * 4 + c.suit;
const known = (cards: (Card | null)[]) => cards.filter((c): c is Card => c !== null);

/** Lá lật ngửa lúc đầu ván: thường giấu lá lớn làm tẩy, thỉnh thoảng làm ngược cho khó đoán. */
export function botPick(cards: Card[], random: () => number): 0 | 1 {
  const lower = compare(evaluate([cards[0]!]), evaluate([cards[1]!])) < 0 ? 0 : 1;
  return random() < 0.75 ? lower : lower === 0 ? 1 : 0;
}

/**
 * Khả năng `mine` (đủ bài của mình, lá tẩy đứng đầu) thắng khi lật bài, biết bài ngửa của đối thủ
 * và mỗi người đang cầm `street` lá.
 */
export function winChance(
  mine: Card[],
  theirsUp: Card[],
  street: number,
  random: () => number,
): number {
  const seen = new Set([...mine, ...theirsUp].map(key));
  const unknown = newDeck().filter((c) => !seen.has(key(c)));
  let wins = 0;
  for (let i = 0; i < SIMS; i++) {
    const deck = shuffle(unknown, random);
    const a = [...mine];
    const b = [deck.pop()!, ...theirsUp];
    for (let n = street; n < 5; n++) {
      a.push(deck.pop()!);
      b.push(deck.pop()!);
    }
    if (compare(evaluate(a), evaluate(b)) > 0) wins++;
  }
  return wins / SIMS;
}

/** Lần bóp tới của khẩu súng này nổ với xác suất bao nhiêu (1/6 lúc đầu, 1 ở ổ cuối). */
const danger = (pulls: number) => 1 / (CHAMBERS - pulls);

const toStep = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(n / ANTE) * ANTE));

/** Nước đi của máy trong vòng tố, hoặc null nếu chưa tới lượt máy. */
export function botAction(view: SeatView, random: () => number): Action | null {
  const me = view.you;
  const h = view.hand;
  if (view.phase !== 'bet' || !h || h.toAct !== me) return null;
  const o = other(me);
  const L = legal(view, me);
  const win = winChance(known(h.cards[me]), known(h.cards[o]), h.street, random);
  const pot = h.pot + h.bets[0] + h.bets[1];

  // Súng đối thủ càng nguy, máy càng sẵn lòng tố để kéo tới lật bài.
  const raiseLine = 0.68 - 0.15 * danger(view.players[o].gun.pulls);
  if (L.raiseMax > 0 && (win > raiseLine || (L.check && random() < BLUFF))) {
    const size = win > 0.85 ? L.raiseMax : win > raiseLine ? pot / 2 : L.raiseMin;
    return { k: 'raise', amount: toStep(size, L.raiseMin, L.raiseMax) };
  }
  if (L.check) return { k: 'check' };

  // Phải theo: đòi khả năng thắng ít nhất bằng phần tiền bỏ thêm, và cao hơn khi súng mình đã nguy.
  const price = L.call / (pot + L.call);
  const foldLine = Math.max(price, 0.3 + 0.35 * danger(view.players[me].gun.pulls));
  return win >= foldLine ? { k: 'call' } : { k: 'fold' };
}
