import { cards, getProducts } from '@/lib/server/catalog';
import { specRows } from '@/lib/catalog/specs';
import { getDict } from '@/lib/i18n';
import { json } from '@/lib/server/http';

/** Card + spec rows for the compare table. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const ids = (u.searchParams.get('ids') ?? '').split(',').filter(Boolean).slice(0, 4);
  const locale = u.searchParams.get('locale') === 'en' ? 'en' : 'uk';
  const d = getDict(locale);
  const byId = new Map(getProducts().map((p) => [p.id, p]));
  const list = ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
  const cs = cards(list, locale);
  return json({ items: list.map((p, i) => ({ card: cs[i], specs: specRows(p, d, locale), play: p.play ?? null, levels: p.levels ?? [] })) });
}
