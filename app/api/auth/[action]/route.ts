import { z } from 'zod';
import { login, register, startSession, endSession, publicUser } from '@/lib/server/auth';
import { fail, json, limited, parse } from '@/lib/server/http';

const loginSchema = z.object({ email: z.string().trim().email().max(160), password: z.string().min(1).max(200) });
const registerSchema = z.object({ email: z.string().trim().email().max(160), password: z.string().min(8).max(200), name: z.string().trim().min(2).max(120), phone: z.string().trim().max(30).optional() });

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (action === 'logout') {
    await endSession();
    return json({ ok: true });
  }
  if (limited(req, 'auth', 10)) return fail('rate_limited', 429);
  if (action === 'login') {
    const { data, error } = await parse(req, loginSchema);
    if (error) return error;
    const u = login(data.email, data.password);
    if (!u) return fail('invalid', 401);
    await startSession(u.id);
    return json({ ok: true, user: publicUser(u) });
  }
  if (action === 'register') {
    const { data, error } = await parse(req, registerSchema);
    if (error) return error;
    const u = register(data);
    if (!u) return fail('exists', 409);
    await startSession(u.id);
    return json({ ok: true, user: publicUser(u) });
  }
  return fail('not_found', 404);
}
