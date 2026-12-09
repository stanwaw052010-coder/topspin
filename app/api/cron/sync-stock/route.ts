import { revalidatePath } from 'next/cache';
import { syncFromBas } from '@/lib/server/integrations/bas';
import { fail, json } from '@/lib/server/http';

/** Call hourly from a scheduler: GET /api/cron/sync-stock with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return fail('CRON_SECRET not set', 501);
  if (req.headers.get('authorization') !== `Bearer ${secret}`) return fail('unauthorized', 401);
  const r = await syncFromBas();
  if (r.ok) revalidatePath('/', 'layout');
  return json(r, r.ok ? 200 : 502);
}
