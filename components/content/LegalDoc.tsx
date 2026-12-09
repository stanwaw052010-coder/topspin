import type { ReactNode } from 'react';
import { Breadcrumbs } from '../ui/Breadcrumbs';
import { dateFmt } from '@/lib/i18n';
import { LEGAL_UPDATED, SELLER, type LegalSection } from '@/lib/legal';
import { CONTACTS } from '@/lib/contacts';
import type { Locale } from '@/lib/types';

/** Long-form legal page: sticky contents, readable measure, seller block. */
export function LegalDoc({ locale, crumbs, title, lead, sections, after }: { locale: Locale; crumbs: { name: string; url: string }[]; title: string; lead: string; sections: LegalSection[]; after?: ReactNode }) {
  const uk = locale === 'uk';
  return (
    <>
      <section className="container-x pt-6 pb-12 lg:pt-8 lg:pb-16">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-10 max-w-4xl text-h1 lg:mt-14" data-reveal-lines>{title}</h1>
        <p className="mt-5 max-w-2xl text-[1.15rem] leading-relaxed text-graphite/80">{lead}</p>
        <p className="mt-4 text-[1rem] text-ink-soft">{uk ? 'Редакція від' : 'Last updated'} <time dateTime={LEGAL_UPDATED}>{dateFmt(LEGAL_UPDATED, locale)}</time></p>
      </section>
      <div className="container-x grid grid-cols-1 gap-10 pb-24 lg:grid-cols-12">
        <aside className="lg:col-span-4 xl:col-span-3">
          <nav aria-label={uk ? 'Зміст' : 'Contents'} className="rounded-[1rem] bg-white p-6 lg:sticky lg:top-28">
            <p className="eyebrow">{uk ? 'Зміст' : 'Contents'}</p>
            <ol className="mt-4 space-y-2">
              {sections.map((s, i) => (
                <li key={s.id}><a href={`#${s.id}`} className="flex gap-3 text-[1rem] leading-snug hover:text-court"><span className="w-6 flex-none font-semibold tabular text-court">{i + 1}.</span>{s.title}</a></li>
              ))}
            </ol>
          </nav>
        </aside>
        <div className="lg:col-span-8 xl:col-span-7">
          <div className="prose-ts max-w-none">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2>{i + 1}. {s.title}</h2>
                {s.body.map((b, j) => (Array.isArray(b) ? <ul key={j}>{b.map((li, k) => <li key={k}>{li}</li>)}</ul> : <p key={j}>{b}</p>))}
              </section>
            ))}
          </div>
          <div className="mt-14 rounded-[1rem] bg-court-50 p-7">
            <h2 className="text-h3">{uk ? 'Продавець і контакти' : 'Seller & contacts'}</h2>
            {SELLER.name ? (
              <p className="mt-3 text-[1.05rem]">{SELLER.name}{SELLER.code ? `, ${uk ? 'код' : 'code'} ${SELLER.code}` : ''}{SELLER.address ? `, ${SELLER.address}` : ''}</p>
            ) : (
              <p className="mt-3 text-[1.05rem]">{uk ? 'Юридичну назву, код і адресу продавця буде опубліковано тут до початку продажів.' : 'The seller’s legal name, registration code and address will be published here before sales begin.'}</p>
            )}
            <p className="mt-2 text-[1.05rem]">TOPSPIN · {uk ? 'шоурум: Київ, вул. Антоновича, 48' : 'showroom: 48 Antonovycha St, Kyiv'} · <a className="link-u font-semibold" href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a> · <a className="link-u font-semibold" href={CONTACTS.phoneHref}>{CONTACTS.phone}</a></p>
            {after && <div className="mt-6">{after}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
