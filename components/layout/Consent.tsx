'use client';
import { useEffect, useState } from 'react';
import Script from 'next/script';
import { AnimatePresence, motion } from 'motion/react';
import { LLink, useI18n } from '../providers/I18n';

const KEY = 'ts-consent';
const GA = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

/** Cookie consent + GA4 / Meta Pixel loader (only with consent and configured IDs). */
export function Consent() {
  const { d } = useI18n();
  const [state, setState] = useState<'unknown' | 'all' | 'necessary' | 'ask'>('unknown');
  useEffect(() => {
    const v = localStorage.getItem(KEY);
    setState(v === 'all' || v === 'necessary' ? v : 'ask');
    const reopen = () => setState('ask');
    window.addEventListener('ts:consent', reopen);
    return () => window.removeEventListener('ts:consent', reopen);
  }, []);
  const choose = (v: 'all' | 'necessary') => {
    const prev = localStorage.getItem(KEY);
    localStorage.setItem(KEY, v);
    // trackers already running can only be unloaded by a reload
    if (prev === 'all' && v === 'necessary') return window.location.reload();
    setState(v);
  };
  return (
    <>
      <AnimatePresence>
        {state === 'ask' && (
          <motion.div
            role="region"
            aria-label="Cookie"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { delay: 1.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ y: 30, opacity: 0 }}
            className="fixed inset-x-3 bottom-3 z-[70] rounded-2xl bg-paper p-4 shadow-[0_24px_60px_-20px_rgba(28,31,30,.5)] ring-1 ring-line sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[24rem] sm:p-5"
          >
            <p className="text-[0.95rem] leading-snug">
              {d.cookie.text}{' '}
              <LLink href="/privacy" className="font-semibold text-court underline underline-offset-2">{d.nav.privacy}</LLink>
            </p>
            <div className="mt-3 flex gap-2 sm:mt-4">
              <button type="button" className="btn btn-dark btn-sm flex-1" onClick={() => choose('all')}>{d.cookie.accept}</button>
              <button type="button" className="btn btn-outline btn-sm flex-1" onClick={() => choose('necessary')}>{d.cookie.decline}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {state === 'all' && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}');`}</Script>
        </>
      )}
      {state === 'all' && PIXEL && (
        <Script id="pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}</Script>
      )}
    </>
  );
}
