import type { Metadata } from 'next';
import { Inter, Inter_Tight } from 'next/font/google';
import '../globals.css';
import { db } from '@/lib/server/db';
import { can, currentUser, staffRoles } from '@/lib/server/auth';
import { AdminNav, type NavItem } from '@/components/admin/Nav';
import { AdminLogin, AdminLogout } from '@/components/admin/forms';
import { Logo } from '@/components/brand/Logo';

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'], variable: '--font-inter-tight', display: 'swap', weight: ['600', '700'] });
const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = { title: { default: 'Адмін-панель', template: '%s · TOPSPIN admin' }, robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const roleName = { admin: 'Адміністратор', content: 'Контент-менеджер', sales: 'Менеджер з продажу' } as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const staff = user && staffRoles.includes(user.role);
  return (
    <html lang="uk" className={`${interTight.variable} ${inter.variable}`}>
      <body className="min-h-svh bg-milk text-graphite antialiased">
        {!staff ? (
          <main className="grid min-h-svh grid-cols-1 lg:grid-cols-2">
            <div className="relative hidden overflow-hidden bg-court p-12 text-milk lg:flex lg:flex-col lg:justify-between">
              <span className="strings-bg absolute inset-0 opacity-50" aria-hidden />
              <Logo className="relative w-56 text-milk" />
              <p className="relative max-w-md font-display text-[2.6rem] leading-[1.02] font-bold tracking-[-0.035em]">Замовлення, перетяжка, каталог і контент — в одному місці.</p>
            </div>
            <div className="flex flex-col items-center justify-center gap-8 p-6">
              <div className="w-full max-w-sm">
                <h1 className="font-display text-[2.2rem] font-bold tracking-[-0.03em]">Вхід для команди</h1>
                <p className="mt-2 text-ink-soft">{user ? 'Ваш акаунт не має ролі співробітника. Увійдіть під робочим акаунтом.' : 'Лише для співробітників TOPSPIN.'}</p>
              </div>
              <AdminLogin />
              <a href="/" className="link-u font-semibold">← На сайт</a>
            </div>
          </main>
        ) : (
          <Shell role={user.role as keyof typeof roleName} name={user.name}>{children}</Shell>
        )}
      </body>
    </html>
  );
}

const demoPasswords = [['ADMIN_PASSWORD', 'admin@'], ['CONTENT_PASSWORD', 'content@'], ['SALES_PASSWORD', 'sales@']].filter(([k]) => !process.env[k]).map(([, e]) => e);

function Shell({ role, name, children }: { role: keyof typeof roleName; name: string; children: React.ReactNode }) {
  const d = db();
  const all: (NavItem & { allow: boolean })[] = [
    { href: '/admin', label: 'Огляд', icon: 'dashboard', group: 'Робота', allow: true },
    { href: '/admin/orders', label: 'Замовлення', icon: 'box', group: 'Продажі', badge: d.orders.filter((o) => o.status === 'new').length, allow: can.orders(role) },
    { href: '/admin/bookings', label: 'Перетяжка', icon: 'strings', group: 'Продажі', badge: d.bookings.filter((b) => b.status === 'new').length, allow: can.orders(role) },
    { href: '/admin/leads', label: 'Заявки', icon: 'chat', group: 'Продажі', badge: d.leads.filter((l) => l.status === 'new').length, allow: can.orders(role) },
    { href: '/admin/subscriptions', label: 'Чекають товар', icon: 'bell', group: 'Продажі', badge: d.subscriptions.filter((s) => s.status === 'waiting').length, allow: can.orders(role) },
    { href: '/admin/products', label: 'Товари й залишки', icon: 'tag', group: 'Каталог і контент', allow: can.catalog(role) },
    { href: '/admin/reviews', label: 'Відгуки', icon: 'star', group: 'Каталог і контент', badge: d.reviews.filter((r) => r.status === 'pending').length, allow: can.content(role) },
    { href: '/admin/banners', label: 'Банери', icon: 'image', group: 'Каталог і контент', allow: can.content(role) },
    { href: '/admin/blog', label: 'Блог', icon: 'doc', group: 'Каталог і контент', allow: can.content(role) },
    { href: '/admin/promo', label: 'Промокоди', icon: 'percent', group: 'Адміністрування', allow: can.users(role) },
    { href: '/admin/users', label: 'Користувачі', icon: 'users', group: 'Адміністрування', allow: can.users(role) },
    { href: '/admin/integrations', label: 'Інтеграції', icon: 'plug', group: 'Адміністрування', allow: can.integrations(role) },
  ];
  const items = all.filter((i) => i.allow).map(({ allow: _a, ...i }) => i);
  return (
    <>
      <AdminNav
        items={items}
        footer={
          <div>
            <p className="px-3 pt-1 leading-tight font-semibold">{name}<span className="block text-[0.9rem] font-normal text-milk/65">{roleName[role]}</span></p>
            <div className="mt-2 grid grid-cols-2 gap-1">
              <a href="/" className="flex items-center gap-2 rounded-[0.6rem] px-3 py-2 text-milk/80 hover:bg-white/8 hover:text-milk"><span aria-hidden>↗</span> Сайт</a>
              <AdminLogout />
            </div>
          </div>
        }
      />
      <main id="main" className="min-h-svh px-4 pt-16 pb-16 sm:px-8 lg:ml-72 lg:pt-10">
        <div className="mx-auto max-w-[88rem]">
          {role === 'admin' && demoPasswords.length > 0 && (
            <p role="note" className="mb-6 rounded-xl bg-clay-100 px-4 py-3 text-[0.98rem] font-semibold text-graphite ring-1 ring-clay/40">
              Демо-паролі для {demoPasswords.join(', ')}. Перед запуском задайте змінні ADMIN_PASSWORD, CONTENT_PASSWORD, SALES_PASSWORD і видаліть .data, щоб облікові записи створились заново.
            </p>
          )}
          {children}
        </div>
      </main>
    </>
  );
}
