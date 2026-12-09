import 'server-only';
import { getProducts, cards } from './catalog';
import { categories, categoryMap } from '../data/categories';
import { brandMap } from '../data/brands';
import { latinKey, normalize, synonyms } from '../catalog/search';
import type { Locale, Product } from '../types';

interface Doc {
  p: Product;
  name: string;
  hay: string; // latin keyed haystack
  words: string[];
  sku: string;
}

function docFor(p: Product): Doc {
  const cat = categoryMap[p.category];
  const parts = [
    p.name,
    p.nameL10n?.uk ?? '',
    p.nameL10n?.en ?? '',
    brandMap[p.brand]?.name ?? p.brand,
    p.type,
    p.type.replace('-', ' '),
    cat.name.uk,
    cat.name.en,
    ...(p.extraCategories ?? []).flatMap((c) => [categoryMap[c].name.uk, categoryMap[c].name.en, c]),
    p.category,
    p.tagline.uk,
    p.tagline.en,
    p.colorName?.uk ?? '',
    String(p.specs.material ?? ''),
    p.play && p.play.comfort >= 8 ? 'comfort elbow' : '',
    p.specs.pattern ? String(p.specs.pattern) : '',
  ];
  const hay = latinKey(parts.join(' '));
  return { p, name: p.name, hay, words: hay.split(' '), sku: p.sku.toLowerCase().replace(/[^a-z0-9]/g, '') };
}

function scoreDoc(doc: Doc, tokens: string[][]): number {
  let score = 0;
  const nameKey = latinKey(`${brandMap[doc.p.brand]?.name ?? ''} ${doc.p.name} ${doc.p.nameL10n?.uk ?? ''}`);
  for (const alts of tokens) {
    let best = 0;
    for (const t of alts) {
      if (!t || (t.length < 2 && !/\d/.test(t))) continue;
      if (t.length >= 6 && doc.sku.startsWith(t.replace(/[^a-z0-9]/g, ''))) best = Math.max(best, 12);
      if (nameKey.includes(t)) best = Math.max(best, nameKey.startsWith(t) || nameKey.includes(` ${t}`) ? 10 : 7);
      else if (doc.words.some((w) => w.startsWith(t))) best = Math.max(best, 5);
      else if (t.length >= 3 && !/^\d+$/.test(t) && doc.hay.includes(t)) best = Math.max(best, 3);
      else if (t.length >= 4 && doc.words.some((w) => near(w, t))) best = Math.max(best, 2);
    }
    if (best === 0) return 0; // every token must hit (AND)
    score += best;
  }
  return score + doc.p.popularity / 50 + (doc.p.variants.some((v) => v.stock > 0) ? 1 : 0);
}

/** one-typo tolerance on word prefix */
function near(w: string, t: string) {
  const a = w.slice(0, t.length);
  if (Math.abs(a.length - t.length) > 1) return false;
  let diff = 0;
  for (let i = 0; i < Math.max(a.length, t.length); i++) if (a[i] !== t[i] && ++diff > 1) return false;
  return true;
}

const STOP = new Set(['для', 'і', 'й', 'та', 'з', 'із', 'на', 'в', 'у', 'до', 'по', 'для', 'и', 'с', 'for', 'and', 'the', 'with', 'of', 'a', 'to']);

function tokenize(q: string): string[][] {
  return normalize(q)
    .split(' ')
    .filter((w) => w && !STOP.has(w))
    // a key that collapsed to a single letter («zzzz» → «z») carries no signal
    .filter((w) => /\d/.test(w) || latinKey(w).length >= 2 || (synonyms[w]?.length ?? 0) > 0)
    .map((w) => [latinKey(w), ...(synonyms[w] ?? []).map(latinKey)]);
}

export function search(q: string, locale: Locale, limit = 24) {
  const docs = getProducts().map(docFor);
  // article / SKU lookup: «TS-RAC-1005», «tsrac1005»
  const skuQ = q.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^ts[a-z]{3}\d{3,}/.test(skuQ)) {
    const byS = docs.filter((x) => x.sku.startsWith(skuQ) || skuQ.startsWith(x.sku));
    if (byS.length) return { total: byS.length, items: cards(byS.slice(0, limit).map((x) => x.p), locale), categories: [] as { id: string; name: string }[] };
  }
  const tokens = tokenize(q);
  if (!tokens.length) return { total: 0, items: [], categories: [] as { id: string; name: string }[] };
  const hits = docs
    .map((d) => ({ d, s: scoreDoc(d, tokens) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const items = cards(hits.slice(0, limit).map((h) => h.d.p), locale);
  const catHits = categories
    .filter((c) => {
      const key = latinKey(`${c.name.uk} ${c.name.en} ${c.id}`);
      return tokens.some((alts) => alts.some((t) => t.length > 2 && key.includes(t)));
    })
    .map((c) => ({ id: c.id, name: c.name[locale] }));
  return { total: hits.length, items, categories: catHits };
}
