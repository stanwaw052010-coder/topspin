import { href, SITE_URL } from './i18n/config';
import { CONTACTS } from './contacts';
import type { Locale } from './types';

/** canonical + hreflang alternates for a locale-less path */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: `${SITE_URL}${href(locale, path)}`,
    languages: { uk: `${SITE_URL}${href('uk', path)}`, en: `${SITE_URL}${href('en', path)}`, 'x-default': `${SITE_URL}${href('uk', path)}` },
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.url}` })),
  };
}

/** Store entity for the home page (contacts page carries its own, richer copy). */
export function orgLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SportingGoodsStore',
    name: 'TOPSPIN',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/img/art/hero-racket.webp`,
    telephone: CONTACTS.phoneHref.replace('tel:', ''),
    email: CONTACTS.email,
    foundingDate: '2019',
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Антоновича, 48', addressLocality: 'Київ', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: CONTACTS.geo.lat, longitude: CONTACTS.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '20:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '11:00', closes: '18:00' },
    ],
    sameAs: [CONTACTS.instagram, CONTACTS.telegram],
  };
}
