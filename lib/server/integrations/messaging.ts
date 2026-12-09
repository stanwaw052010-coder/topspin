import 'server-only';
import { tx, uid, type Notification } from '../db';
import { isConfigured } from './index';

function log(n: Omit<Notification, 'id' | 'createdAt'>) {
  tx((d) => {
    d.notifications.unshift({ id: uid(), createdAt: new Date().toISOString(), ...n });
    d.notifications = d.notifications.slice(0, 500);
  });
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** Staff alert to the shop's Telegram chat. */
export async function notifyStaff(subject: string, lines: string[]) {
  const body = lines.join('\n');
  if (!isConfigured('telegram')) {
    log({ channel: 'telegram', subject, body, status: 'skipped', reason: 'TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set' });
    return false;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: `<b>${esc(subject)}</b>\n${esc(body)}`, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    const ok = res.ok;
    log({ channel: 'telegram', subject, body, status: ok ? 'sent' : 'failed', reason: ok ? undefined : `HTTP ${res.status}` });
    return ok;
  } catch (e) {
    log({ channel: 'telegram', subject, body, status: 'failed', reason: String(e) });
    return false;
  }
}

/** Customer email via Resend. */
export async function emailCustomer(to: string | undefined, subject: string, html: string) {
  if (!to) return false;
  if (!isConfigured('email')) {
    log({ channel: 'email', to, subject, body: html.replace(/<[^>]+>/g, ' ').slice(0, 400), status: 'skipped', reason: 'RESEND_API_KEY / EMAIL_FROM not set' });
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    log({ channel: 'email', to, subject, body: subject, status: res.ok ? 'sent' : 'failed', reason: res.ok ? undefined : `HTTP ${res.status}` });
    return res.ok;
  } catch (e) {
    log({ channel: 'email', to, subject, body: subject, status: 'failed', reason: String(e) });
    return false;
  }
}
