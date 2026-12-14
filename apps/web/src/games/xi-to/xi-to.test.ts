import assert from 'node:assert/strict';
import { test } from 'node:test';
import { botAction, botPick, winChance } from './bot';
import { Category, compare, evaluate, newDeck, type Card, type Suit } from './cards';
import {
  act,
  ANTE,
  createMatch,
  legal,
  pick,
  REVEAL_MS,
  ROULETTE_MS,
  START_CHIPS,
  tick,
  viewFor,
  type Match,
  type Seat,
} from './engine';

const c = (s: string): Card => {
  const suit = { S: 0, C: 1, D: 2, H: 3 }[s.at(-1)!] as Suit;
  const r = s.slice(0, -1);
  const rank = { J: 11, Q: 12, K: 13, A: 14 }[r] ?? Number(r);
  return { rank, suit };
};
const hand = (s: string) => evaluate(s.split(' ').map(c));

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('deck is 32 cards from 7 to A', () => {
  const d = newDeck();
  assert.equal(d.length, 32);
  assert.equal(new Set(d.map((x) => `${x.rank}${x.suit}`)).size, 32);
  assert.equal(Math.min(...d.map((x) => x.rank)), 7);
});

test('hand categories, with flush above full house as in Xì Tố', () => {
  assert.equal(hand('7H 8H 9H 10H JH').category, Category.StraightFlush);
  assert.equal(hand('9S 9H 9D 9C KH').category, Category.Quads);
  assert.equal(hand('7H 9H JH QH AH').category, Category.Flush);
  assert.equal(hand('KS KH KD 8C 8H').category, Category.FullHouse);
  assert.equal(hand('AS 7H 8D 9C 10H').category, Category.Straight, 'A nối với 7 thành sảnh thấp');
  assert.equal(hand('QS QH QD 8C 9H').category, Category.Trips);
  assert.equal(hand('QS QH 8D 8C 9H').category, Category.TwoPair);
  assert.equal(hand('QS QH 8D 7C 9H').category, Category.Pair);
  assert.equal(hand('QS JH 8D 7C 9H').category, Category.HighCard);
  assert.ok(compare(hand('7H 9H JH QH AH'), hand('AS AH AD KC KH')) > 0, 'Thùng thắng Cù lũ');
  assert.ok(
    compare(hand('AS 7H 8D 9C 10H'), hand('7S 8H 9D 10C JH')) < 0,
    'A-7-8-9-10 là sảnh nhỏ nhất',
  );
});

test('equal hands are decided by the suit of the top card: Cơ > Rô > Chuồn > Bích', () => {
  assert.ok(compare(hand('KH KS 9D 8C 7H'), hand('KD KC 9S 8D 7S')) > 0);
  assert.ok(compare(evaluate([c('AS')]), evaluate([c('AC')])) < 0);
  assert.equal(hand('KH KS 9D 8C 7H').name, 'Đôi K');
});

/** Chơi một ván theo kiểu cả hai đều Không tố / Theo cho tới lật bài. */
function checkDown(m: Match, now: number) {
  pick(m, 0, 0, now);
  pick(m, 1, 1, now);
  let guard = 0;
  while (m.phase === 'bet' && guard++ < 20) {
    const s = m.hand!.toAct;
    const L = legal(m, s);
    assert.ok(act(m, s, L.check ? { k: 'check' } : { k: 'call' }, now));
  }
}

test('a checked-down hand ends at showdown, and the loser has to pull the trigger', () => {
  const random = seeded(3);
  const m = createMatch(['An', 'Bình'], random, 0);
  assert.equal(m.players[0].chips, START_CHIPS - ANTE);
  checkDown(m, 0);
  assert.equal(m.phase, 'reveal');
  const h = m.hand!;
  assert.equal(h.street, 5);
  assert.ok(h.showdown);
  assert.equal(h.won, ANTE * 2);
  assert.equal(m.players[h.winner!].chips, START_CHIPS + ANTE);
  // Hết thời gian xem bài: người thua cầm súng.
  assert.equal(tick(m, REVEAL_MS, random), true);
  assert.equal(m.phase, 'roulette');
  const loser = (1 - h.winner!) as Seat;
  assert.equal(m.roulette!.seat, loser);
  assert.equal(m.roulette!.pull, 1);
  assert.equal(m.roulette!.bang, m.players[loser].gun.bullet === 0);
});

test('folding costs only chips: no trigger, straight to the next hand', () => {
  const random = seeded(4);
  const m = createMatch(['An', 'Bình'], random, 0);
  pick(m, 0, 0, 0);
  pick(m, 1, 0, 0);
  const s = m.hand!.toAct;
  assert.ok(act(m, s, { k: 'raise', amount: 20 }, 0));
  assert.ok(act(m, (1 - s) as Seat, { k: 'fold' }, 0));
  assert.equal(m.hand!.winner, s);
  assert.equal(m.hand!.showdown, false);
  tick(m, REVEAL_MS, random);
  assert.equal(m.phase, 'pick');
  assert.equal(m.handNo, 2);
  assert.equal(m.roulette, null);
});

test('raises are capped at the pot before the last card, and all-in is allowed on the last card', () => {
  const random = seeded(5);
  const m = createMatch(['An', 'Bình'], random, 0);
  pick(m, 0, 0, 0);
  pick(m, 1, 0, 0);
  const first = m.hand!.toAct;
  const L = legal(m, first);
  assert.equal(L.raiseMax, ANTE * 2, 'tố tối đa bằng tiền trên bàn');
  assert.equal(L.allIn, false);
  assert.equal(act(m, first, { k: 'raise', amount: L.raiseMax + 1 }, 0), false);
  // Không tố tới lá cuối.
  while (m.hand!.street < 5) {
    const s = m.hand!.toAct;
    act(m, s, { k: 'check' }, 0);
  }
  const last = legal(m, m.hand!.toAct);
  assert.equal(last.allIn, true);
  assert.equal(last.raiseMax, START_CHIPS - ANTE);
});

test('surviving a pull moves the cylinder on; the bullet chamber ends the match', () => {
  const random = seeded(6);
  const m = createMatch(['An', 'Bình'], random, 0);
  let now = 0;
  let pulls = 0;
  // Đánh tới khi có người gục: đạn chắc chắn nổ trong 6 lần bóp của một khẩu.
  for (let i = 0; i < 40 && m.phase !== 'over'; i++) {
    checkDown(m, now);
    now += REVEAL_MS;
    tick(m, now, random);
    if (m.phase === 'roulette') {
      const r = m.roulette!;
      const before = m.players[r.seat].gun.pulls;
      assert.equal(r.pull, before + 1);
      now += ROULETTE_MS;
      tick(m, now, random);
      pulls++;
      if (!r.bang) assert.equal(m.players[r.seat].gun.pulls, before + 1);
      else assert.equal(m.winner, 1 - r.seat);
    }
  }
  assert.equal(m.phase, 'over');
  assert.ok(pulls >= 1 && pulls <= 11);
});

test('a player who cannot pay the ante must pull the trigger, and gets a fresh stack if they survive', () => {
  const random = seeded(7);
  const m = createMatch(['An', 'Bình'], random, 0);
  m.players[1].gun = { bullet: 5, pulls: 0 };
  m.players[1].chips = 3;
  // Ván đang chạy bị úp ngay để sang ván mới.
  pick(m, 0, 0, 0);
  pick(m, 1, 0, 0);
  act(m, m.hand!.toAct, { k: 'fold' }, 0);
  m.players[1].chips = 3;
  tick(m, REVEAL_MS, random);
  assert.equal(m.phase, 'roulette');
  assert.equal(m.roulette!.reason, 'broke');
  assert.equal(m.roulette!.bang, false);
  tick(m, REVEAL_MS + ROULETTE_MS, random);
  assert.equal(m.phase, 'pick');
  assert.equal(m.players[1].chips, 3 + START_CHIPS - ANTE);
});

test('timeouts act for the player: pick the first card, then check or fold', () => {
  const random = seeded(8);
  const m = createMatch(['An', 'Bình'], random, 0);
  assert.ok(tick(m, 20_000, random));
  assert.equal(m.phase, 'bet');
  const s = m.hand!.toAct;
  assert.ok(tick(m, 20_000 + 30_000, random));
  assert.equal(m.hand!.said[s], 'Không tố');
});

test('the view hides the opponent hole card, their pick and every bullet', () => {
  const random = seeded(9);
  const m = createMatch(['An', 'Bình'], random, 0);
  pick(m, 1, 1, 0);
  let v = viewFor(m, 0, 0);
  assert.deepEqual(v.hand!.cards[1], [null, null], 'đang chọn lá: chưa thấy bài đối thủ');
  assert.equal(v.hand!.picked[1], -1);
  assert.ok(v.hand!.cards[0].every((x) => x !== null));
  assert.equal(v.players[0].gun.bullet, -1);
  assert.equal(v.players[1].gun.bullet, -1);
  assert.ok(!('deck' in v.hand!));
  pick(m, 0, 0, 0);
  v = viewFor(m, 0, 0);
  assert.equal(v.hand!.cards[1][0], null, 'tẩy của đối thủ vẫn úp');
  assert.notEqual(v.hand!.cards[1][1], null);
});

// ---------------------------------------------------------------------------
// Máy chơi (bot.ts)
// ---------------------------------------------------------------------------

test('bot against bot: every move is legal and the match always ends with someone shot', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const random = seeded(seed);
    const m = createMatch(['Máy 1', 'Máy 2'], random, 0);
    let now = 0;
    for (let step = 0; m.phase !== 'over'; step++) {
      assert.ok(step < 5000, `trận ${seed} không kết thúc`);
      const h = m.hand!;
      if (m.phase === 'pick') {
        for (const s of [0, 1] as Seat[])
          if (h.picked[s] === null) assert.ok(pick(m, s, botPick(h.cards[s], random), now));
      } else if (m.phase === 'bet') {
        const s = h.toAct;
        const a = botAction(viewFor(m, s, now), random);
        assert.ok(a, 'tới lượt thì máy phải có nước đi');
        assert.ok(act(m, s, a, now), `nước đi không hợp lệ: ${JSON.stringify(a)}`);
      } else {
        now = m.deadline;
        tick(m, now, random);
      }
    }
    assert.ok(m.winner === 0 || m.winner === 1);
  }
});

/** Ván ở `street` lá: ghế 0 vừa tố 10, tới lượt máy (ghế 1). Lá tẩy đứng đầu mỗi tay bài. */
function facingBet(seat0: string, seat1: string, street: number, botPulls = 0) {
  const random = seeded(11);
  const m = createMatch(['An', 'Máy'], random, 0);
  pick(m, 0, 0, 0);
  pick(m, 1, 0, 0);
  const h = m.hand!;
  h.cards = [seat0.split(' ').map(c), seat1.split(' ').map(c)];
  h.street = street;
  h.toAct = 0;
  m.players[1].gun.pulls = botPulls;
  assert.ok(act(m, 0, { k: 'raise', amount: 10 }, 0));
  return viewFor(m, 1, 0);
}

test('bot never sees what it should not: a hidden hole card reaches it as null', () => {
  const v = facingBet('AH 7C', 'KS QD', 2);
  assert.equal(v.hand!.cards[0][0], null);
  assert.equal(v.players[0].gun.bullet, -1);
});

test('bot raises with a hand that is far ahead', () => {
  const a = botAction(facingBet('8D 7C 9S', 'AH AS AD', 3), seeded(12));
  assert.equal(a?.k, 'raise');
});

test('bot folds a hopeless hand against a bet', () => {
  const v = facingBet('KD AH AC', '7S 8C 9D', 3);
  assert.ok(winChance([c('7S'), c('8C'), c('9D')], [c('AH'), c('AC')], 3, seeded(13)) < 0.2);
  assert.deepEqual(botAction(v, seeded(13)), { k: 'fold' });
});

test('bot folds a fair hand once its own gun is down to the last chamber', () => {
  const hand = ['JD 8C', 'KS QD', 2] as const;
  const chance = winChance([c('KS'), c('QD')], [c('8C')], 2, seeded(14));
  assert.ok(chance > 0.5 && chance < 0.65, `khả năng thắng ${chance}`);
  assert.deepEqual(botAction(facingBet(...hand, 0), seeded(14)), { k: 'call' });
  assert.deepEqual(botAction(facingBet(...hand, 5), seeded(14)), { k: 'fold' });
});
