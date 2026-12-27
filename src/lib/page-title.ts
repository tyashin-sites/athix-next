/**
 * Search-result sized titles and descriptions. Same rules as the platform's
 * `composePageTitle()` / `shortenTitle()` (tyashin-platform brand-name.ts):
 * the brand is added only when it fits, and nothing is ever cut mid-word.
 *
 * No `@/` imports here, so tests/seo.test.mjs can load this file.
 */
/** Brand suffix only up to here. */
export const MAX_TITLE = 60;
/** A title 1 or 2 characters over still shows whole; cutting it reads worse. */
export const MAX_TITLE_HARD = 62;
export const MAX_DESCRIPTION = 160;

const DANGLING = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'during', 'for', 'from', 'how', 'in', 'into', 'is', 'of', 'on', 'or', 'our', 'that', 'the', 'to', 'vs', 'with', 'why', 'your']);

function wholeWords(text: string, max: number): string {
  if (text.length <= max) return text;
  const words = text.slice(0, max + 1).split(' ');
  words.pop(); // partial word, or the empty piece after a space
  while (words.length > 1 && DANGLING.has(words[words.length - 1].replace(/[^\p{L}]/gu, '').toLowerCase())) words.pop();
  return words.join(' ').replace(/[\s,;:|.\-–—&]+$/, '');
}

/** Longest leading clause that fits, else the last whole word that fits. */
export function shortenTitle(text: string, max = MAX_TITLE_HARD): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  // "Headline | Burlington": keep the place, shorten the headline.
  const place = t.match(/^(.*\S)(\s\|\s[^|]*Burlington)$/);
  if (place && place[2].length <= 25) return shortenTitle(place[1], max - place[2].length) + place[2];
  let best = '';
  for (const m of t.matchAll(/\s*[:|—–]\s|\s-\s|\s\(|[?!](?=\s)/g)) {
    const clause = t.slice(0, m.index + (/^[?!]$/.test(m[0]) ? 1 : 0)).trim();
    if (clause.length > max) break;
    if (clause.length >= 15) best = clause;
  }
  return best || wholeWords(t, max);
}

/** "<title> | <brand>" when it fits in a search result, else the title alone. */
export function composeTitle(title: string, brand: string, max = MAX_TITLE): string {
  const t = shortenTitle(title);
  if (t.toLowerCase().includes(brand.toLowerCase())) return t;
  const joined = `${t} | ${brand}`;
  return joined.length <= max ? joined : t;
}

/** Blog descriptions come from the admin: keep whole sentences, else whole words. */
export function fitDescription(text: string, max = MAX_DESCRIPTION): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const sentence = t.slice(0, max + 1).match(/^.*[.!?](?=\s)/)?.[0] ?? '';
  return sentence.length >= 70 ? sentence : `${wholeWords(t, max - 1)}…`;
}
