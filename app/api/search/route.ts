import { search } from '@/lib/server/search';
import { json } from '@/lib/server/http';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').slice(0, 80);
  const locale = url.searchParams.get('locale') === 'en' ? 'en' : 'uk';
  const limit = Math.min(48, Number(url.searchParams.get('limit')) || 8);
  return json(search(q, locale, limit));
}
