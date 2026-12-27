// tyashin-platform#218: titles fit 60 characters, descriptions 70 to 160.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, globSync } from 'node:fs';
import { composeTitle, shortenTitle, fitDescription } from '../src/lib/page-title.ts';
import { toGuides } from '../src/lib/blog-guides.ts';
import { SERVICES } from '../src/data/services.ts';
import { CONDITIONS } from '../src/data/conditions.ts';

const BRAND = 'Athix Physio & Sports Rehab';

test('the brand is added only when it fits', () => {
  assert.equal(composeTitle('Privacy Policy', BRAND), `Privacy Policy | ${BRAND}`);
  assert.equal(composeTitle('Knee Physiotherapy in Burlington', BRAND), 'Knee Physiotherapy in Burlington');
  assert.equal(composeTitle(`About ${BRAND}`, BRAND), `About ${BRAND}`);
});

test('long blog titles shorten to a clause or whole word, keeping Burlington', () => {
  assert.equal(shortenTitle('Myofascial Chains Explained: Kinetic Chains, Movement & Physiotherapy'), 'Myofascial Chains Explained');
  assert.equal(shortenTitle("Dry Needling vs Acupuncture — What's the Difference? | Burlington"), 'Dry Needling vs Acupuncture | Burlington');
  assert.equal(shortenTitle('Badminton Injuries: Knee, Ankle & Shoulder | Physio Burlington'), 'Badminton Injuries: Knee, Ankle & Shoulder | Physio Burlington');
  const long = shortenTitle('Fascia neuromuscular control and biomechanics during the badminton lunge and smash');
  assert.ok(long.length <= 60);
  assert.equal(long, 'Fascia neuromuscular control and biomechanics');
});

test('descriptions keep whole sentences or whole words', () => {
  const s = 'A first sentence that is comfortably longer than seventy characters, so it can stand alone. ';
  assert.equal(fitDescription(s + 'x'.repeat(100)), s.trim());
  const cut = fitDescription('word '.repeat(60));
  assert.ok(cut.length <= 160 && cut.endsWith('word…'));
});

test('every page description is 70 to 160 characters and unique', () => {
  const all = [...SERVICES, ...CONDITIONS].map((x) => x.metaDescription);
  for (const f of globSync('src/app/**/page.tsx')) {
    const m = readFileSync(f, 'utf8').match(/pageMetadata\(\{[\s\S]*?description:\s*'([^'\n]*)'/);
    if (m) all.push(m[1]);
  }
  assert.equal(all.length, SERVICES.length + CONDITIONS.length + 14);
  for (const d of all) assert.ok(d.length >= 70 && d.length <= 160, `${d.length}: ${d}`);
  for (const d of all) assert.match(d, /[.!?]$/);
  assert.equal(new Set(all).size, all.length);
});

test('blog rows: both API shapes, bad rows dropped', () => {
  const row = { slug: 'a', title: 'A &amp; B', excerpt: '<p>Hi</p>' };
  const want = [{ slug: 'a', title: 'A & B', excerpt: 'Hi' }];
  assert.deepEqual(toGuides([row, null, { title: 'no slug' }]), want);
  assert.deepEqual(toGuides({ posts: [row] }), want);
  assert.deepEqual(toGuides(undefined), []);
});
