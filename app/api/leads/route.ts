import { z } from 'zod';
import { tx, uid } from '@/lib/server/db';
import { currentUser } from '@/lib/server/auth';
import { notifyStaff } from '@/lib/server/integrations/messaging';
import { fail, json, limited, parse } from '@/lib/server/http';

const schema = z.object({
  kind: z.enum(['club', 'contact', 'return', 'coach', 'test']),
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(160),
  company: z.string().trim().max(160).optional(),
  city: z.string().trim().max(120).optional(),
  message: z.string().trim().max(2000).optional(),
  website: z.string().max(0).optional(), // honeypot
});
const titles = { club: 'Заявка від клубу/тренера', contact: 'Повідомлення з сайту', return: 'Заява на повернення/обмін', coach: 'Заявка на тренерський акаунт', test: 'Запит на тест-драйв ракетки' };

export async function POST(req: Request) {
  if (limited(req, 'leads', 6)) return fail('rate_limited', 429);
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const user = await currentUser();
  const id = uid();
  tx((d) => d.leads.unshift({ id, createdAt: new Date().toISOString(), kind: data.kind, name: data.name, contact: data.contact, company: data.company, city: data.city, message: data.message, status: 'new', userId: user?.id }));
  await notifyStaff(titles[data.kind], [`${data.name} — ${data.contact}`, data.company ?? '', data.city ?? '', data.message ?? ''].filter(Boolean));
  return json({ ok: true });
}
