import { z } from 'zod';
import { quote, lineInput } from '@/lib/server/commerce';
import { currentUser } from '@/lib/server/auth';
import { json, parse } from '@/lib/server/http';
import { deliveryMethods, type DeliveryMethod } from '@/lib/pricing';

const schema = z.object({
  lines: z.array(lineInput).max(50),
  promo: z.string().trim().max(40).optional(),
  useBonus: z.boolean().optional(),
  delivery: z.object({ method: z.enum(deliveryMethods as [DeliveryMethod, ...DeliveryMethod[]]), cityRef: z.string().max(60).optional() }).optional(),
  phone: z.string().max(30).optional(),
  locale: z.enum(['uk', 'en']).default('uk'),
});

export async function POST(req: Request) {
  const { data, error } = await parse(req, schema);
  if (error) return error;
  const user = await currentUser();
  return json(await quote(data, user, data.locale));
}
