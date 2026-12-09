'use client';
import { useState } from 'react';
import { useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';

const Q = encodeURIComponent('Київ, вулиця Антоновича, 48');

/** Lightweight illustrated map; the interactive Google map loads only on request. */
export function ShowroomMap() {
  const { locale } = useI18n();
  const [live, setLive] = useState(false);
  return (
    <div className="relative h-full min-h-[22rem] overflow-hidden rounded-[1rem] bg-court-50">
      {live ? (
        <iframe title="TOPSPIN — Google Maps" src={`https://www.google.com/maps?q=${Q}&z=16&output=embed`} className="absolute inset-0 size-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <>
          <svg viewBox="0 0 800 560" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="800" height="560" fill="#e6ede7" />
            <g fill="#d6e2d9">
              <rect x="40" y="40" width="180" height="120" rx="6" /><rect x="250" y="40" width="200" height="120" rx="6" /><rect x="480" y="40" width="270" height="120" rx="6" />
              <rect x="40" y="200" width="180" height="150" rx="6" /><rect x="480" y="200" width="270" height="150" rx="6" />
              <rect x="40" y="390" width="180" height="140" rx="6" /><rect x="250" y="390" width="200" height="140" rx="6" /><rect x="480" y="390" width="270" height="140" rx="6" />
            </g>
            <rect x="250" y="200" width="200" height="150" rx="6" fill="#c3d8cc" />
            <g stroke="#fff" strokeWidth="18" strokeLinecap="round">
              <path d="M0 180h800M0 370h800M235 0v560M465 0v560" />
            </g>
            <g stroke="#fff" strokeWidth="8" opacity=".9"><path d="M0 0L800 560" /></g>
            <text x="250" y="172" fontSize="15" fontWeight="600" fill="#434a46" fontFamily="system-ui">{locale === 'uk' ? 'вул. Антоновича' : 'Antonovycha St'}</text>
            <text x="476" y="300" fontSize="15" fontWeight="600" fill="#434a46" fontFamily="system-ui" transform="rotate(90 476 300)">{locale === 'uk' ? 'вул. Велика Васильківська' : 'Velyka Vasylkivska St'}</text>
            <g transform="translate(350 262)">
              <circle r="46" fill="#1e4d3a" opacity=".12"><animate attributeName="r" values="30;56;30" dur="3s" repeatCount="indefinite" /></circle>
              <circle r="26" fill="#1e4d3a" />
              <circle r="14" fill="#d7f24a" />
            </g>
          </svg>
          <div className="absolute top-4 left-4 rounded-lg bg-paper px-3 py-2 text-[0.92rem] font-semibold shadow">TOPSPIN · {locale === 'uk' ? 'Антоновича, 48' : '48 Antonovycha St'}</div>
          <button type="button" onClick={() => setLive(true)} className="btn btn-white btn-sm absolute right-4 bottom-4 shadow">
            <Icon name="pin" size={18} /> {locale === 'uk' ? 'Інтерактивна карта' : 'Interactive map'}
          </button>
        </>
      )}
    </div>
  );
}
