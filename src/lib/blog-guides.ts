/**
 * Blog posts for /llms.txt and /llms-full.txt (pattern: billion-ply-next).
 * Read from the Tyashin blog API's own host, never this site's hostname.
 * Fails closed: no key or an API error means no "Blog posts" section, never a
 * broken file. A post published in the admin appears within 5 minutes.
 *
 * No `@/` imports here, so tests/seo.test.mjs can load this file.
 */
export interface BlogGuide {
  slug: string;
  title: string;
  excerpt: string;
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ',
  '&rsquo;': '’', '&lsquo;': '‘', '&rdquo;': '”', '&ldquo;': '“', '&ndash;': '–', '&mdash;': '—', '&hellip;': '…',
};

/** HTML fragment → one line of plain text. */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#39;/gi, (m) => ENTITIES[m.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

/** API rows → guides. Rows without a slug or title are dropped. */
export function toGuides(data: unknown): BlogGuide[] {
  const rows = Array.isArray(data) ? data : (data as { posts?: unknown } | null)?.posts;
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((p) => p && typeof p.slug === 'string' && p.slug && typeof p.title === 'string' && p.title)
    .map((p) => ({
      slug: p.slug,
      title: htmlToText(p.title),
      excerpt: typeof p.excerpt === 'string' ? htmlToText(p.excerpt) : '',
    }));
}

/** Every published post, newest first (the API's order). Never throws. */
export async function getBlogGuides(): Promise<BlogGuide[]> {
  const key = process.env.TYASHIN_API_KEY;
  if (!key) return [];
  const origin = (process.env.TYASHIN_API_URL || 'https://website-api.tyashin.com').replace(/\/+$/, '');
  try {
    const res = await fetch(`${origin}/api/v1/public/blog/posts?page=1&limit=50`, {
      headers: { 'X-API-Key': key, Accept: 'application/json' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10_000),
    } as RequestInit);
    if (!res.ok) return [];
    return toGuides(((await res.json()) as { data?: unknown }).data);
  } catch {
    return [];
  }
}
