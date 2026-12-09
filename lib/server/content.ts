import 'server-only';
import { db } from './db';

export function getBanners() {
  const today = new Date().toISOString().slice(0, 10);
  return db()
    .banners.filter((b) => b.active && (!b.until || b.until >= today))
    .sort((a, b) => a.order - b.order);
}

export function getPosts() {
  return db()
    .posts.filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  return db().posts.find((p) => p.slug === slug && p.published);
}
