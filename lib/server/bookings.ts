import 'server-only';
import { db } from './db';

/** 3 machines → 3 rackets per hour slot. Express racket occupies 2 places. */
export const MACHINES = 3;
export const DAYS_AHEAD = 14;
const TZ = 'Europe/Kyiv';

export function kyivNow() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, hour: Number(get('hour')), minute: Number(get('minute')) };
}

export function hoursFor(date: string) {
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return dow === 0 ? { open: 11, close: 18 } : { open: 10, close: 20 };
}

export function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function bookingDates() {
  const { date } = kyivNow();
  return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(date, i));
}

export function slotsFor(date: string) {
  const { open, close } = hoursFor(date);
  const now = kyivNow();
  const taken: Record<string, number> = {};
  for (const b of db().bookings) {
    if (b.date !== date || b.status === 'cancelled' || b.handover === 'novaposhta') continue;
    taken[b.time] = (taken[b.time] ?? 0) + b.rackets * (b.express ? 2 : 1);
  }
  const out: { time: string; free: number }[] = [];
  for (let h = open; h < close; h++) {
    const time = `${String(h).padStart(2, '0')}:00`;
    const past = date < now.date || (date === now.date && (h < now.hour + 1 || (h === now.hour + 1 && now.minute > 30)));
    out.push({ time, free: past ? 0 : Math.max(0, MACHINES - (taken[time] ?? 0)) });
  }
  return out;
}

export function isValidSlot(date: string, time: string, places: number) {
  if (!bookingDates().includes(date)) return false;
  const s = slotsFor(date).find((x) => x.time === time);
  return !!s && s.free >= places;
}

/** next free slot for display */
export function nextFreeSlot() {
  for (const d of bookingDates()) {
    const s = slotsFor(d).find((x) => x.free > 0);
    if (s) return { date: d, time: s.time };
  }
  return null;
}
