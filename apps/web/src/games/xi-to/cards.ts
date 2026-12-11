// Bộ bài và cách xếp hạng bộ của Xì Tố. Dữ liệu thuần, không đụng giao diện, để luật (engine.ts),
// bàn 3D và test dùng chung.
//
// Xì Tố đánh bằng bộ bài rút gọn: bỏ các lá nhỏ, chỉ giữ 7 tới A (32 lá). Bài ít lá nên Thùng hiếm hơn
// Cù lũ, vì vậy Thùng xếp trên Cù lũ (khác Poker 52 lá). Hai bộ cùng hạng thì so lá theo thứ tự quan
// trọng, cuối cùng so chất của lá cao nhất: Cơ > Rô > Chuồn > Bích. Bài không có hai lá trùng nhau nên
// không bao giờ hoà.

/** Chất theo thứ tự từ nhỏ tới lớn: 0 Bích, 1 Chuồn, 2 Rô, 3 Cơ. */
export type Suit = 0 | 1 | 2 | 3;
/** 7..14, trong đó 11 J, 12 Q, 13 K, 14 A. */
export type Rank = number;
export type Card = { rank: Rank; suit: Suit };

export const LOW_RANK = 7;
export const HIGH_RANK = 14;

export const SUIT_SYMBOL: Record<Suit, string> = { 0: '♠', 1: '♣', 2: '♦', 3: '♥' };
export const SUIT_NAME: Record<Suit, string> = { 0: 'Bích', 1: 'Chuồn', 2: 'Rô', 3: 'Cơ' };
export const isRed = (s: Suit) => s === 2 || s === 3;

export function rankLabel(r: Rank) {
  return r <= 10 ? String(r) : ['J', 'Q', 'K', 'A'][r - 11]!;
}

export const cardLabel = (c: Card) => `${rankLabel(c.rank)}${SUIT_SYMBOL[c.suit]}`;

export function newDeck(): Card[] {
  const deck: Card[] = [];
  for (let rank = LOW_RANK; rank <= HIGH_RANK; rank++)
    for (let suit = 0; suit < 4; suit++) deck.push({ rank, suit: suit as Suit });
  return deck;
}

/** Xáo Fisher–Yates với hàm ngẫu nhiên truyền vào (test truyền hàm cố định để ra cùng một bộ bài). */
export function shuffle(deck: Card[], random: () => number): Card[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [d[i], d[j]] = [d[j]!, d[i]!];
  }
  return d;
}

/** Hạng bộ, số càng lớn càng mạnh. Dùng hằng số thường thay cho enum vì test chạy Node bỏ kiểu. */
export const Category = {
  HighCard: 0,
  Pair: 1,
  TwoPair: 2,
  Trips: 3,
  Straight: 4,
  FullHouse: 5,
  Flush: 6,
  Quads: 7,
  StraightFlush: 8,
} as const;
export type Category = (typeof Category)[keyof typeof Category];

export const CATEGORY_NAME = [
  'Mậu thầu',
  'Đôi',
  'Thú',
  'Sám cô',
  'Sảnh',
  'Cù lũ',
  'Thùng',
  'Tứ quý',
  'Thùng phá sảnh',
] as const;

export type HandValue = {
  category: Category;
  /** Các lá để so khi cùng hạng, theo thứ tự quan trọng (vd Cù lũ: lá bộ ba rồi lá đôi). */
  ranks: Rank[];
  /** Chất của lá quyết định cao nhất, dùng khi mọi lá đều bằng nhau. */
  suit: Suit;
  /** Tên đọc cho người chơi, vd "Đôi K", "Thùng". */
  name: string;
};

/**
 * Đánh giá 1 tới 5 lá. Với ít hơn 5 lá (bài ngửa giữa ván) chỉ có Đôi, Thú, Sám cô, Tứ quý hoặc Mậu
 * thầu; Sảnh và Thùng cần đủ 5 lá.
 */
export function evaluate(cards: Card[]): HandValue {
  const byRank = new Map<Rank, Card[]>();
  for (const c of cards) byRank.set(c.rank, [...(byRank.get(c.rank) ?? []), c]);
  // Nhóm nhiều lá đứng trước, cùng số lá thì lá lớn đứng trước.
  const groups = [...byRank.values()].sort(
    (a, b) => b.length - a.length || b[0]!.rank - a[0]!.rank,
  );
  const counts = groups.map((g) => g.length);
  const groupRanks = groups.map((g) => g[0]!.rank);
  const bestSuit = (g: Card[]) => Math.max(...g.map((c) => c.suit)) as Suit;

  const five = cards.length === 5;
  const flush = five && cards.every((c) => c.suit === cards[0]!.suit);
  let straightTop = 0;
  if (five && groups.length === 5) {
    const rs = groupRanks; // đã sắp giảm dần
    if (rs[0]! - rs[4]! === 4) straightTop = rs[0]!;
    // A đứng đầu sảnh thấp nhất A-7-8-9-10 (bộ bài bỏ 2..6 nên A nối với 7).
    else if (rs[0] === HIGH_RANK && rs[1] === 10 && rs[4] === LOW_RANK) straightTop = 10;
  }

  const r = rankLabel;
  if (straightTop && flush) {
    const top = cards.find((c) => c.rank === straightTop)!;
    return {
      category: Category.StraightFlush,
      ranks: [straightTop],
      suit: top.suit,
      name: `Thùng phá sảnh ${r(straightTop)}`,
    };
  }
  if (counts[0] === 4)
    return {
      category: Category.Quads,
      ranks: groupRanks,
      suit: bestSuit(groups[0]!),
      name: `Tứ quý ${r(groupRanks[0]!)}`,
    };
  if (flush) {
    const sorted = [...cards].sort((a, b) => b.rank - a.rank);
    return {
      category: Category.Flush,
      ranks: sorted.map((c) => c.rank),
      suit: sorted[0]!.suit,
      name: `Thùng ${SUIT_NAME[sorted[0]!.suit]}`,
    };
  }
  if (counts[0] === 3 && counts[1] === 2)
    return {
      category: Category.FullHouse,
      ranks: groupRanks,
      suit: bestSuit(groups[0]!),
      name: `Cù lũ ${r(groupRanks[0]!)} và ${r(groupRanks[1]!)}`,
    };
  if (straightTop) {
    const top = cards.find((c) => c.rank === straightTop)!;
    return {
      category: Category.Straight,
      ranks: [straightTop],
      suit: top.suit,
      name: `Sảnh ${r(straightTop)}`,
    };
  }
  if (counts[0] === 3)
    return {
      category: Category.Trips,
      ranks: groupRanks,
      suit: bestSuit(groups[0]!),
      name: `Sám cô ${r(groupRanks[0]!)}`,
    };
  if (counts[0] === 2 && counts[1] === 2)
    return {
      category: Category.TwoPair,
      ranks: groupRanks,
      suit: bestSuit(groups[0]!),
      name: `Thú ${r(groupRanks[0]!)} và ${r(groupRanks[1]!)}`,
    };
  if (counts[0] === 2)
    return {
      category: Category.Pair,
      ranks: groupRanks,
      suit: bestSuit(groups[0]!),
      name: `Đôi ${r(groupRanks[0]!)}`,
    };
  return {
    category: Category.HighCard,
    ranks: groupRanks,
    suit: bestSuit(groups[0]!),
    name: `Mậu thầu ${r(groupRanks[0]!)}`,
  };
}

/** Dương nếu a mạnh hơn b, âm nếu yếu hơn. Hai bộ khác lá không bao giờ ra 0. */
export function compare(a: HandValue, b: HandValue): number {
  if (a.category !== b.category) return a.category - b.category;
  for (let i = 0; i < Math.max(a.ranks.length, b.ranks.length); i++) {
    const d = (a.ranks[i] ?? 0) - (b.ranks[i] ?? 0);
    if (d) return d;
  }
  return a.suit - b.suit;
}
