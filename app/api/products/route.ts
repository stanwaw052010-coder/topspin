import { cards, getProducts } from '@/lib/server/catalog';
import { json } from '@/lib/server/http';

/** Card DTOs by ids (favorites, compare, recently viewed). */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const ids = (u.searchParams.get('ids') ?? '').split(',').filter(Boolean).slice(0, 60);
  const locale = u.searchParams.get('locale') === 'en' ? 'en' : 'uk';
  const byId = new Map(getProducts().map((p) => [p.id, p]));
  const list = ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
  return json({ items: cards(list, locale) });
}
