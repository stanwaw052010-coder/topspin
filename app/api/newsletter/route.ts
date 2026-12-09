import { z } from 'zod';
import { tx } from '@/lib/server/db';
import { fail, json, limited, parse } from '@/lib/server/http';

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(160) });

export async function POST(req: Request) {
  if (limited(req, 'newsletter', 5)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  tx((d) => {
    if (!d.newsletter.some((n) => n.email === data.email)) d.newsletter.unshift({ email: data.email, createdAt: new Date().toISOString() });
  });
  return json({ ok: true });
}
