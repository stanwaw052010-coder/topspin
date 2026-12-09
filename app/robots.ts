import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/i18n/config';

export default function robots(): MetadataRoute.Robots {
  const privatePaths = ['/admin', '/api/', '/cart', '/checkout', '/account', '/favorites', '/compare', '/search'];
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: [...privatePaths, ...privatePaths.map((p) => `/en${p}`)] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
