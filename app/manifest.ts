import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TOPSPIN — тенісний магазин і майстерня',
    short_name: 'TOPSPIN',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F3EC',
    theme_color: '#1E4D3A',
    lang: 'uk',
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
      { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' },
    ],
  };
}
