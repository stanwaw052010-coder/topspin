import { bookingDates, slotsFor } from '@/lib/server/bookings';
import { json } from '@/lib/server/http';

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get('date');
  const dates = bookingDates();
  if (!date) return json({ dates: dates.map((d) => ({ date: d, free: slotsFor(d).reduce((a, s) => a + s.free, 0) })) });
  if (!dates.includes(date)) return json({ slots: [] });
  return json({ slots: slotsFor(date) });
}
