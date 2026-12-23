// A design rendered by the real site builder: composeSite, the same
// renderPage, block assembler and hardening a client's build takes.
import fs from 'node:fs';
import { composeSite } from '../compose.mjs';
import { themeOf } from '../theme.mjs';
import { uiWords } from '../ui-words.mjs';
import { scanText } from '../../../check-ui-bans.mjs';

const LANGS = ['en', 'ar'];

/** "- x" is a list item, "### x" a question, the first line the head. */
export const nodesOf = (lines, head = 'h2') => lines.map((t, i) => {
  if (i === 0) return { k: head, t };
  if (t.startsWith('- ')) return { k: 'li', t: t.slice(2) };
  if (t.startsWith('### ')) return { k: 'h3', t: t.slice(4) };
  return { k: 'p', t };
});

const pageOf = (d) => ({ key: 'home', name: 'Home',
  files: { en: 'en/index.html', ar: 'ar/index.html' },
  copy: { seo: { titleEn: d.lead.en[0], titleAr: d.lead.ar[0],
    descriptionEn: d.lead.en[1], descriptionAr: d.lead.ar[1] },
  callsToAction: [{ label: d.cta, destination: '#contact' }] },
  doc: Object.fromEntries(LANGS.map((l) => [l, {
    lead: nodesOf(d.lead[l], 'h1'),
    sections: d.sections.map((s) => nodesOf(s[l])),
    footer: [l === 'en' ? 'A sample design. Not a real business.'
      : 'تصميم نموذجي. ليس نشاطًا حقيقيًا.'] }])) });

export async function contextOf(d, out) {
  const brand = d.brand ?? 'Sample';
  return { out, files: [], onFile: {}, pages: [pageOf(d)], languages: LANGS,
    brand, words: await uiWords(brand), screens: {}, stories: {},
    theme: themeOf(d.palette, { ground: d.ground, accent: d.accent }),
    direction: d.direction, systemCss: d.css, formKey: 'home',
    scene: d.scene ?? null };
}

/** Renders one design into `out`; Map file -> faults. */
export async function buildDesign(d, out, { harden = false } = {}) {
  fs.mkdirSync(out, { recursive: true });
  const ctx = await contextOf(d, out);
  const plan = { home: { hero: d.hero, css: '',
    sections: d.sections.map((s) => ({ layout: s.layout, html: s.html })) } };
  ctx.plans = plan;
  return composeSite(ctx, { pages: ctx.pages, languages: LANGS }, {
    harden: harden ? undefined : false,
    check: (html) => scanText('index.html', html)
      .map((f) => `${f.rule}: ${f.why}`) });
}
