import { siteConfig, FULL_ADDRESS, WHATSAPP_URL } from '@/config/site';
import { SITE_URL } from '@/lib/seo';
import { SERVICES } from '@/data/services';
import { CONDITIONS } from '@/data/conditions';
import { FAQ } from '@/data/faq';
import type { BlogGuide } from '@/lib/blog-guides';

/** Text of /llms.txt and /llms-full.txt. Facts only, all from the site's own data. */

function header(): string[] {
  const p = siteConfig.practitioner;
  return [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.description}`,
    '',
    `- Practitioner: ${p.displayName} — ${p.credentials}. Registered with the College of Physiotherapists of Ontario; authorized to perform acupuncture including dry needling. Languages: ${p.languages.join(', ')}.`,
    `- Address: ${FULL_ADDRESS} (${siteConfig.address.locationNote}).`,
    `- Phone / WhatsApp: ${siteConfig.contact.phoneDisplay}. Phone: ${siteConfig.contact.phone2Display}. Email: ${siteConfig.contact.email}.`,
    `- Booking: ${WHATSAPP_URL} — ${siteConfig.hours.policy}`,
    `- Hours: ${siteConfig.hours.summary}`,
    '- Payment: private clinic; extended health insurance accepted with direct billing to all major insurers where the plan allows; no physician referral required; fees on request; physiotherapy is HST-exempt.',
    `- Areas served: ${siteConfig.serviceAreas.join(', ')}.`,
    '',
  ];
}

function guideLines(guides: BlogGuide[]): string[] {
  if (!guides.length) return [];
  return [
    '## Blog posts',
    ...guides.map((g) => `- [${g.title}](${SITE_URL}/blog/${g.slug})${g.excerpt ? `: ${g.excerpt}` : ''}`),
    '',
  ];
}

export function llmsTxt(guides: BlogGuide[] = []): string {
  return [
    ...header(),
    '## Services',
    ...SERVICES.map((s) => `- [${s.name}](${SITE_URL}/services/${s.slug}): ${s.summary}`),
    `- [Sports Rehabilitation](${SITE_URL}/sports-rehabilitation): staged rehabilitation from injury back to sport.`,
    '',
    '## Conditions treated',
    ...CONDITIONS.map((c) => `- [${c.name}](${SITE_URL}/conditions/${c.slug}): ${c.conditions.join(', ')}`),
    '',
    '## Pages',
    `- [About](${SITE_URL}/about)`,
    `- [Your first visit](${SITE_URL}/first-visit)`,
    `- [Insurance & billing](${SITE_URL}/insurance-and-billing)`,
    `- [FAQ](${SITE_URL}/faq)`,
    `- [Community](${SITE_URL}/community)`,
    `- [Contact & location](${SITE_URL}/contact)`,
    `- [Blog](${SITE_URL}/blog)`,
    '',
    ...guideLines(guides),
    '## More',
    `- [Full text: services, conditions and FAQs](${SITE_URL}/llms-full.txt)`,
    '',
  ].join('\n');
}

export function llmsFullTxt(guides: BlogGuide[] = []): string {
  const out = [...header(), '## Services', ''];
  for (const s of SERVICES) {
    out.push(`### ${s.name}`, '', `Page: ${SITE_URL}/services/${s.slug}`, '', s.summary, '', ...s.what, '');
    out.push('Who it is for:', ...s.who.map((x) => `- ${x}`), '', 'What to expect:', ...s.expect.map((x) => `- ${x}`), '');
  }
  out.push('## Conditions treated', '');
  for (const c of CONDITIONS) {
    out.push(`### ${c.name}`, '', `Page: ${SITE_URL}/conditions/${c.slug}`, '', `Conditions: ${c.conditions.join(', ')}.`, '', ...c.intro, '');
    out.push('What the assessment looks at:', ...c.whatWeLookAt.map((x) => `- ${x}`), '');
  }
  out.push('## Frequently asked questions', '', `Page: ${SITE_URL}/faq`, '');
  for (const f of FAQ) out.push(`### ${f.q}`, '', f.a, '');
  out.push(...guideLines(guides));
  return out.join('\n');
}
