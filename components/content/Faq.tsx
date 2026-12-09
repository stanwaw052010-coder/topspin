import { Icon } from '../ui/Icon';
import type { FaqItem } from '@/lib/content/faq';
import type { Locale } from '@/lib/types';

/** Native <details> accordion: works without JS, animated where supported. */
export function FaqList({ items, locale, tone = 'light', ld = true }: { items: FaqItem[]; locale: Locale; tone?: 'light' | 'dark'; ld?: boolean }) {
  return (
    <>
      <div className={`divide-y border-y ${tone === 'dark' ? 'divide-white/15 border-white/15' : 'divide-line border-line'}`}>
        {items.map((f, i) => (
          <details key={i} className="faq group" name="faq">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[1.15rem] leading-snug font-semibold sm:text-[1.25rem] [&::-webkit-details-marker]:hidden">
              <span>{f.q[locale]}</span>
              <span className={`grid size-9 flex-none place-items-center rounded-full transition-all duration-500 ease-[var(--ease-out-expo)] group-open:rotate-45 ${tone === 'dark' ? 'bg-white/10 group-open:bg-ball group-open:text-graphite' : 'bg-milk-200 group-open:bg-graphite group-open:text-milk'}`}>
                <Icon name="plus" size={18} />
              </span>
            </summary>
            <p className={`max-w-3xl pb-6 text-[1.05rem] leading-relaxed ${tone === 'dark' ? 'text-milk/85' : 'text-graphite/85'}`}>{f.a[locale]}</p>
          </details>
        ))}
      </div>
      {ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q[locale], acceptedAnswer: { '@type': 'Answer', text: f.a[locale] } })),
            }),
          }}
        />
      )}
    </>
  );
}
