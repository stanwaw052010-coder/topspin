import 'server-only';

export interface InstaPost { id: string; caption?: string; image: string; permalink: string }

/** Latest posts via Instagram Graph API. Returns null when not configured or unavailable. */
export async function instagramFeed(limit = 8): Promise<InstaPost[] | null> {
  const token = process.env.INSTAGRAM_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_url,thumbnail_url,permalink,media_type&limit=${limit}&access_token=${token}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data: { id: string; caption?: string; media_url: string; thumbnail_url?: string; permalink: string; media_type: string }[] };
    return json.data.map((m) => ({ id: m.id, caption: m.caption, image: m.media_type === 'VIDEO' ? (m.thumbnail_url ?? m.media_url) : m.media_url, permalink: m.permalink }));
  } catch {
    return null;
  }
}
