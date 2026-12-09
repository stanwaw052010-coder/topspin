'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { useCart } from '@/store/cart';
import { useUI } from '@/store/ui';

/** Copy a promo code and pre-apply it to the cart. */
export function CopyCode({ code }: { code: string }) {
  const { locale } = useI18n();
  const setPromo = useCart((s) => s.setPromo);
  const toast = useUI((s) => s.toast);
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
        } catch {
          /* clipboard can be blocked; the code is applied to the cart anyway */
        }
        setPromo(code);
        setDone(true);
        toast({ text: locale === 'uk' ? `Код ${code} скопійовано й додано до кошика` : `Code ${code} copied and added to your cart`, tone: 'success' });
        setTimeout(() => setDone(false), 2200);
      }}
      className="group inline-flex items-center gap-3 rounded-[0.7rem] border-2 border-dashed border-current px-4 py-2.5 font-display text-[1.3rem] font-bold tracking-wide"
      aria-label={`${locale === 'uk' ? 'Скопіювати код' : 'Copy code'} ${code}`}
    >
      {code}
      <Icon name={done ? 'check' : 'doc'} size={18} className="opacity-70 group-hover:opacity-100" />
    </button>
  );
}
