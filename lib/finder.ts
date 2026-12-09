/**
 * Racket finder — coach methodology encoded as a transparent scoring model.
 * Pure module: used by the client quiz, testable on the server.
 */
import type { Level, PlayProfile, ProductCardData } from './types';

export type QKey = 'who' | 'age' | 'experience' | 'frequency' | 'swing' | 'want' | 'arm' | 'budget';
export type Answers = Partial<Record<QKey, string>>;

export const finderOptions: Record<QKey, string[]> = {
  who: ['adult', 'kid'],
  age: ['a4', 'a6', 'a8', 'a10', 'a12'],
  experience: ['start', 'y1', 'y3', 'comp'],
  frequency: ['rare', 'regular', 'often'],
  swing: ['short', 'medium', 'full'],
  want: ['power', 'control', 'spin', 'comfort'],
  arm: ['no', 'sometimes', 'yes'],
  budget: ['low', 'mid', 'any'],
};

/** 7 questions for adults, 5 for kids */
export function questionsFor(a: Answers): QKey[] {
  return a.who === 'kid' ? ['who', 'age', 'experience', 'frequency', 'budget'] : ['who', 'experience', 'frequency', 'swing', 'want', 'arm', 'budget'];
}

export function answersFromLevel(level: string | null): Answers {
  switch (level) {
    case 'beginner':
      return { who: 'adult', experience: 'start' };
    case 'amateur':
      return { who: 'adult', experience: 'y1' };
    case 'advanced':
      return { who: 'adult', experience: 'y3' };
    case 'kid':
      return { who: 'kid' };
    default:
      return {};
  }
}

export interface FinderRacket {
  card: ProductCardData;
  kind: 'adult' | 'junior';
  head: number;
  weight: number;
  ra: number;
  balance: number;
  inches?: number;
  ages?: [number, number];
  play?: PlayProfile;
  levels: Level[];
  /** grip variant to add by default */
  variantId: string;
  variantLabel: string;
  maxQty: number;
}

export type StringKey = 'comfort' | 'spin' | 'control' | 'power' | 'kid';
export type Reason =
  | { k: 'head'; n: number; t: 'headBig' | 'headMid' | 'headSmall' }
  | { k: 'weight'; n: number; t: 'weightLight' | 'weightMid' | 'weightHeavy' }
  | { k: 'ra'; n: number; t: 'raSoft' | 'raMid' | 'raStiff' }
  | { k: 'play'; t: keyof PlayProfile }
  | { k: 'length'; n: number; a: string };

export interface Recommendation {
  item: FinderRacket;
  match: number;
  reasons: Reason[];
  stringKey: StringKey;
  tension: number;
}

const ageInches: Record<string, number> = { a4: 19, a6: 21, a8: 23, a10: 25, a12: 26 };
const expLevel: Record<string, Level> = { start: 'beginner', y1: 'amateur', y3: 'advanced', comp: 'advanced' };

function budgetPenalty(price: number, budget?: string) {
  if (budget === 'low') return price > 5000 ? (price - 5000) / 90 : 0;
  if (budget === 'mid') return price > 9500 ? (price - 9500) / 90 : price < 4000 ? 6 : 0;
  return 0;
}

function stringFor(a: Answers): { stringKey: StringKey; tension: number } {
  if (a.who === 'kid') return { stringKey: 'kid', tension: 21 };
  if (a.arm === 'yes' || a.want === 'comfort') return { stringKey: 'comfort', tension: a.arm === 'yes' ? 22 : 23 };
  if (a.want === 'spin') return { stringKey: 'spin', tension: 23 };
  if (a.want === 'control') return { stringKey: 'control', tension: a.swing === 'full' ? 24 : 23 };
  return { stringKey: 'power', tension: 22 };
}

function adultScore(r: FinderRacket, a: Answers) {
  const exp = a.experience ?? 'y1';
  let th = { start: 105, y1: 100, y3: 99, comp: 98 }[exp] ?? 100;
  let tw = { start: 268, y1: 285, y3: 300, comp: 310 }[exp] ?? 285;
  if (a.swing === 'short') { th += 3; tw -= 14; }
  if (a.swing === 'full') { th -= 1; tw += 8; }
  if (a.frequency === 'rare') tw -= 6;
  if (a.frequency === 'often') tw += 5;
  let p = Math.abs(r.head - th) * 1.5 + Math.abs(r.weight - tw) * 0.42;
  if (a.arm === 'yes' && r.ra > 63) p += (r.ra - 63) * 4;
  if (a.arm === 'sometimes' && r.ra > 66) p += (r.ra - 66) * 3;
  if (a.want && r.play) p += (10 - r.play[a.want as keyof PlayProfile]) * 3.2;
  if (!r.levels.includes(expLevel[exp])) p += 9;
  p += budgetPenalty(r.card.price, a.budget);
  return p;
}

function kidScore(r: FinderRacket, a: Answers) {
  const target = ageInches[a.age ?? 'a8'] ?? 23;
  let p: number;
  if (r.kind === 'junior') p = Math.abs((r.inches ?? 23) - target) * 16;
  else p = a.age === 'a12' ? 10 + Math.max(0, r.weight - 260) * 0.35 + (a.experience === 'start' ? 8 : 0) : 999;
  // committed juniors get the graphite models, beginners don't need to overpay
  if (a.experience === 'start' && r.card.price > 2600) p += 5;
  if ((a.experience === 'y3' || a.experience === 'comp' || a.frequency === 'often') && r.card.price < 2000) p += 5;
  p += budgetPenalty(r.card.price, a.budget);
  return p;
}

function reasonsFor(r: FinderRacket, a: Answers): Reason[] {
  if (r.kind === 'junior' && r.inches) {
    return [
      { k: 'length', n: r.inches, a: r.ages ? `${r.ages[0]}–${r.ages[1]}` : '' },
      { k: 'weight', n: r.weight, t: 'weightLight' },
      ...(r.play ? [{ k: 'play', t: strongest(r.play) } as Reason] : []),
    ];
  }
  const out: Reason[] = [
    { k: 'head', n: r.head, t: r.head >= 102 ? 'headBig' : r.head >= 99 ? 'headMid' : 'headSmall' },
    { k: 'weight', n: r.weight, t: r.weight < 285 ? 'weightLight' : r.weight <= 300 ? 'weightMid' : 'weightHeavy' },
  ];
  if (a.arm && a.arm !== 'no') out.push({ k: 'ra', n: r.ra, t: r.ra <= 63 ? 'raSoft' : r.ra <= 67 ? 'raMid' : 'raStiff' });
  if (r.play) out.push({ k: 'play', t: a.want && r.play[a.want as keyof PlayProfile] >= 8 ? (a.want as keyof PlayProfile) : strongest(r.play) });
  return out.slice(0, 3);
}

const strongest = (p: PlayProfile) => (Object.entries(p) as [keyof PlayProfile, number][]).sort((x, y) => y[1] - x[1])[0][0];

export function recommend(items: FinderRacket[], a: Answers, n = 3): Recommendation[] {
  const kid = a.who === 'kid';
  const pool = items.filter((r) => r.card.inStock && (kid ? true : r.kind === 'adult'));
  const scored = pool
    .map((r) => ({ r, p: kid ? kidScore(r, a) : adultScore(r, a) }))
    .filter((x) => x.p < 500)
    .sort((x, y) => x.p - y.p || y.r.card.rating - x.r.card.rating);
  // keep variety: no more than two from one brand
  const picked: typeof scored = [];
  for (const s of scored) {
    if (picked.filter((x) => x.r.card.brand === s.r.card.brand).length >= 2) continue;
    picked.push(s);
    if (picked.length === n) break;
  }
  const { stringKey, tension } = stringFor(a);
  return picked.map(({ r, p }) => ({
    item: r,
    match: Math.round(Math.max(54, Math.min(98, 99 - p * 0.85))),
    reasons: reasonsFor(r, a),
    stringKey,
    tension,
  }));
}

export const stringSlugs: Record<StringKey, string | null> = {
  comfort: 'wilson-nxt-16',
  power: 'wilson-nxt-16',
  spin: 'solinco-hyper-g-125',
  control: 'luxilon-alu-power-125',
  kid: null,
};
