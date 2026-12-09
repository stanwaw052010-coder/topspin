import 'server-only';
import { NextResponse } from 'next/server';
import type { z } from 'zod';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export const fail = (error: string, status = 400, extra: Record<string, unknown> = {}) => json({ ok: false, error, ...extra }, status);

const buckets = new Map<string, { n: number; at: number }>();
/** naive in-memory rate limit: `max` requests per `windowMs` per ip+key */
export function limited(req: Request, key: string, max = 20, windowMs = 60_000) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
  const k = `${key}:${ip}`;
  const now = Date.now();
  const b = buckets.get(k);
  if (!b || now - b.at > windowMs) {
    buckets.set(k, { n: 1, at: now });
    return false;
  }
  b.n++;
  return b.n > max;
}

export async function parse<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<{ data: z.infer<T>; error?: undefined } | { data?: undefined; error: Response }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: fail('bad_json') };
  }
  const r = schema.safeParse(body);
  if (!r.success) {
    const fields = Object.fromEntries(r.error.issues.map((i) => [i.path.join('.'), i.message]));
    return { error: fail('validation', 422, { fields }) };
  }
  return { data: r.data };
}
