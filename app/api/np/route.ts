import { isConfigured } from '@/lib/server/integrations';
import { npCities, npWarehouses } from '@/lib/server/integrations/novaposhta';
import { fail, json, limited } from '@/lib/server/http';

export async function GET(req: Request) {
  if (!isConfigured('novaposhta')) return json({ configured: false, items: [] });
  if (limited(req, 'np', 60)) return fail('rate_limited', 429);
  const u = new URL(req.url);
  const type = u.searchParams.get('type');
  const q = (u.searchParams.get('q') ?? '').slice(0, 60);
  try {
    if (type === 'cities') return json({ configured: true, items: q.length < 2 ? [] : await npCities(q) });
    if (type === 'warehouses') {
      const cityRef = u.searchParams.get('cityRef') ?? '';
      if (!cityRef) return json({ configured: true, items: [] });
      return json({ configured: true, items: await npWarehouses(cityRef, q, u.searchParams.get('kind') === 'locker' ? 'locker' : 'branch') });
    }
    return fail('bad_type');
  } catch (e) {
    console.error('[np]', e);
    return json({ configured: true, error: 'np_unavailable', items: [] }, 502);
  }
}
