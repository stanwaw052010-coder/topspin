import { db } from '@/lib/server/db';
import { can, requireStaff } from '@/lib/server/auth';
import { integrations } from '@/lib/server/integrations';
import { lastSync } from '@/lib/server/integrations/bas';
import { SITE_URL } from '@/lib/i18n/config';
import { runBasSync } from '../actions';
import { ActionForm, Submit } from '@/components/admin/forms';
import { CsvImport } from '@/components/admin/CsvImport';
import { Card, Empty, NoAccess, PageHead, Pill, fmtDate } from '@/components/admin/ui';

export const metadata = { title: 'Інтеграції' };

export default async function Integrations() {
  const u = await requireStaff(can.integrations);
  if (!u) return <NoAccess />;
  const list = integrations();
  const d = db();
  const sync = lastSync();
  const code = 'rounded bg-milk px-1.5 py-0.5 font-mono text-[0.88rem]';
  const hooks: Record<string, string> = { liqpay: `${SITE_URL}/api/payments/liqpay`, monobank: `${SITE_URL}/api/payments/monobank`, bas: `${SITE_URL}/api/cron/sync-stock` };

  return (
    <div className="space-y-6">
      <PageHead title="Інтеграції" lead="Сайт нічого не імітує: поки ключ не додано у змінні середовища сервера, функція чесно показується як «не підключено», а заявки й замовлення зберігаються тут і обробляються вручну." />
      <Card title="Сервіси">
        <ul className="divide-y divide-line">
          {list.map((i) => (
            <li key={i.id} className="grid grid-cols-1 gap-3 py-4 lg:grid-cols-[16rem_1fr_auto] lg:items-start">
              <div>
                <p className="font-semibold">{i.name}</p>
                <p className="text-[0.95rem] text-ink-soft">{i.purpose.uk}</p>
              </div>
              <div className="text-[0.95rem]">
                <p>Змінні: {i.env.map((e) => <code key={e} className={`${code} mr-1.5 inline-block`}>{e}</code>)}</p>
                {hooks[i.id] && <p className="mt-1.5">{i.id === 'bas' ? 'Планувальник щогодини: GET ' : 'Webhook / callback: '}<code className={code}>{hooks[i.id]}</code>{i.id === 'bas' && <> з заголовком <code className={code}>Authorization: Bearer $CRON_SECRET</code></>}</p>}
                {i.docs.startsWith('http') && <a href={i.docs} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-court underline">Документація ↗</a>}
              </div>
              <Pill status={i.configured ? 'sent' : 'skipped'}>{i.configured ? 'підключено' : 'не підключено'}</Pill>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card title="BAS / 1С: залишки й ціни">
          <p className="text-[0.98rem]">Очікуваний формат відповіді облікової системи: JSON-масив <code className={code}>[{'{'} &quot;sku&quot;: &quot;TS-RAC-1005-L2&quot;, &quot;stock&quot;: 3, &quot;price&quot;: 9999 {'}'}]</code>.</p>
          <p className="mt-3 text-[0.98rem]">Остання синхронізація: {sync ? <><b>{fmtDate(sync.at)}</b> — {sync.ok ? 'успішно' : 'помилка'}: {sync.message}</> : 'ще не було'}</p>
          <ActionForm action={runBasSync} className="mt-4"><Submit className="btn btn-dark">Синхронізувати зараз</Submit></ActionForm>
        </Card>
        <Card title={<span id="csv">Імпорт залишків із CSV</span>}>
          <CsvImport />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card title="Журнал сповіщень">
          {d.notifications.length ? (
            <ul className="max-h-[28rem] divide-y divide-line overflow-y-auto">
              {d.notifications.slice(0, 80).map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-3 py-2.5 text-[0.95rem]">
                  <span className="min-w-0"><span className="font-semibold">{n.channel === 'telegram' ? 'Telegram' : n.channel === 'email' ? 'Email' : 'SMS'}{n.to ? ` → ${n.to}` : ''}</span><span className="block truncate">{n.subject}</span>{n.reason && <span className="block text-[0.88rem] text-ink-soft">{n.reason}</span>}</span>
                  <span className="flex flex-none flex-col items-end gap-1"><Pill status={n.status}>{{ sent: 'надіслано', skipped: 'пропущено', failed: 'помилка' }[n.status]}</Pill><span className="text-[0.85rem] text-ink-soft">{fmtDate(n.createdAt)}</span></span>
                </li>
              ))}
            </ul>
          ) : <Empty text="Сповіщень ще не було." />}
        </Card>
        <Card title="Журнал інтеграцій">
          {d.integrationsLog.length ? (
            <ul className="max-h-[28rem] divide-y divide-line overflow-y-auto">
              {d.integrationsLog.slice(0, 80).map((l, i) => (
                <li key={i} className="flex items-start justify-between gap-3 py-2.5 text-[0.95rem]">
                  <span><span className="font-semibold uppercase">{l.integration}</span> <span className="text-ink-soft">{l.message}</span></span>
                  <span className="flex flex-none flex-col items-end gap-1"><Pill status={l.ok ? 'sent' : 'failed'}>{l.ok ? 'ok' : 'помилка'}</Pill><span className="text-[0.85rem] text-ink-soft">{fmtDate(l.at)}</span></span>
                </li>
              ))}
            </ul>
          ) : <Empty text="Записів немає." />}
        </Card>
      </div>
    </div>
  );
}
