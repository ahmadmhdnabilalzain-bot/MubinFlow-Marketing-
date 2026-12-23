// The pure build of a design: render every page, assemble each page's
// blocks, write the files, then the technical layer and the hardening
// once over the folder. No model is called here.
import fs from 'node:fs';
import path from 'node:path';
import { assemble, assembledFaults } from '../web-assemble.mjs';
import { bindForms } from '../site-form-bind.mjs';
import { applyPageBasics, applyTechnicalLayer }
  from '../site-layer-apply.mjs';
import { hardenSite } from '../site-harden.mjs';
import { wrapLines } from '../site-layer.mjs';
import { renderPage } from './render.mjs';
import { stageScript } from './stage.mjs';
import { toldHome } from './story/styles.mjs';
import { scriptOf, withScript } from './pages/script.mjs';
import { NEEDS_FILE } from './pages/needs.mjs';
import { kindOf } from './pages/kind.mjs';
import { productOf } from './pages/product-facts.mjs';
import { serverFile } from './pages/server.mjs';
import { urlOf } from './inputs.mjs';
import { uaeToday } from '../uae-today.mjs';
import { orgOf } from './org.mjs';
import { decode, faqOf } from '../seo-geo-page.mjs';
import { esc } from './html.mjs';
import { keepNames, unheld } from './names.mjs';
import { withMenu } from './menu.mjs';
import { notFoundPage } from './not-found.mjs';
import { drawCards, shareOf } from './share.mjs';
import { writeFacts } from './facts-ld.mjs';

/** Every (page, language) with its file name. */
export const targets = (plan) => plan.pages.flatMap((page) =>
  plan.languages.filter((lang) => !(page.englishOnly && lang === 'ar'))
    .map((lang) => ({ page, lang, file: page.files[lang] })));

async function writeOne(t, ctx, check) {
  const html = renderPage(t.page, t.lang, ctx.plans[t.page.key], ctx);
  // the client's legal text is carried as it is: the wording gates are
  // for our words, and the page's own frame is gated on every other page
  const bad = t.page.legal ? [] : check(html, ctx.signedScreen);
  if (bad.length) return bad;
  const runtime = `mf-${t.file.replace('.html', '').replace('/', '-')}.js`;
  // a composed page may carry one small script of its own; the staged
  // home adds its first screen's to it
  const own = [scriptOf(t.page, ctx), t.page.key === 'home' && ctx.first
    && !toldHome(ctx) ? stageScript : null].filter(Boolean).join('\n') || null;
  const built = own ? withScript(html, ctx.out, runtime, own)
    : await assemble(html, { dir: ctx.out, files: ctx.files, runtime,
      onFile: ctx.onFile,
      ...(ctx.catalogueFile
        ? { catalogueFile: ctx.catalogueFile } : {}) });
  if (!built.ok) return built.faults;
  const bound = bindForms(keepNames(built.html, ctx.names ?? [])).html;
  const faults = assembledFaults(bound, ctx.out, undefined, runtime);
  fs.mkdirSync(path.join(ctx.out, path.dirname(t.file)), { recursive: true });
  const page = withMenu(rootUrls(bound), ctx.out, urlOf(t.file));
  fs.writeFileSync(path.join(ctx.out, t.file), `${page}\n`);
  return faults;
}

/** A page sits in /en/ or /ar/: the shared files are named from the root. */
export const rootUrls = (html) => html.replace(
  /((?:src|href|srcset)=")(assets\/|mf-[\w-]+\.js")/g, '$1/$2')
  // a block's own files (a model and its poster) are named there too
  .replace(/data-mf-props='[^']*'/g, (m) => m.replace(/"assets\//g,
    '"/assets/'));

/** The root address sends a visitor to the English home: the host does
 * it before any page loads; the page is for a host without that rule. */
export function frontDoor(ctx) {
  const to = urlOf(ctx.pages[0].files.en);
  fs.writeFileSync(path.join(ctx.out, '_redirects'), `/ ${to} 301\n`);
  const canon = ctx.origin
    ? `<link rel="canonical" href="${ctx.origin}${to}">\n` : '';
  fs.writeFileSync(path.join(ctx.out, 'index.html'), '<!doctype html>\n'
    + '<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    + `<meta http-equiv="refresh" content="0; url=${to}">\n${canon}`
    + `<title>${esc(ctx.brand)}</title>\n</head>\n<body>\n`
    + `<a href="${to}">${esc(ctx.brand)}</a>\n</body>\n</html>\n`);
}

/** The questions a written page shows, for its FAQPage markup. */
function faqIn(ctx, file) {
  const at = path.join(ctx.out, file);
  if (!fs.existsSync(at)) return {};
  const faq = faqOf(unheld(fs.readFileSync(at, 'utf8')))
    .map((f) => [decode(f.q), decode(f.a)]).filter(([q, a]) => q && a);
  return faq.length ? { faq } : {};
}

const plain = (t) => String(t ?? '').toLowerCase().replace(/[\s,]+/g, ' ')
  .trim();
const amount = (t) => /\d[\d,]*(?:\.\d+)?/.exec(t)?.[0].replaceAll(',', '');

/** The offers of one product: its filed prices that the page shows. No
 * sentence of the page is ever read as a price. */
function offerIn(page, ctx, lang, name) {
  const doc = page.doc?.[lang];
  const shown = plain([...(doc?.lead ?? []), ...(doc?.sections ?? [])
    .flat()].map((n) => n.t).join(' ')).replaceAll(' ', '');
  const mine = (item) => plain(name) === plain(item)
    || plain(name).endsWith(`- ${plain(item)}`);
  const offers = (ctx.onFile?.prices ?? [])
    .filter((p) => mine(p.item) && new RegExp(`(?<![\\d.])${
      amount(p.price)}(?![\\d.]*\\d)`).test(shown))
    .map((p) => ({ '@type': 'Offer', priceCurrency: 'AED',
      price: amount(p.price), description: p.price }));
  return offers.length ? { offers } : {};
}

/** What a product page tells search engines: the product by its name,
 * the page's own words, and an offer only of a filed price it shows. */
export function productIn(page, ctx, lang, description) {
  if (kindOf(page, ctx) !== 'product') return {};
  const { name } = productOf(page, ctx);
  return { service: { '@type': 'SoftwareApplication', description, name,
    applicationCategory: 'BusinessApplication',
    ...offerIn(page, ctx, lang, name) } };
}

/** The technical layer spec of the whole site. */
export function siteSpec(ctx, list) {
  const pages = list.map(({ page, lang, file }) => {
    const seo = page.copy.seo;
    const ar = lang === 'ar';
    // privacy and terms are not what an assistant is asked to read
    // markup may only say what the page shows (SEO gate 51): its own
    // first paragraph, not the separate meta description
    const description = page.doc[lang].lead.find((n) => n.k === 'p')?.t
      ?? (ar ? seo.descriptionAr : seo.descriptionEn);
    return { path: urlOf(file), lang, core: kindOf(page, ctx) !== 'legal',
      ...faqIn(ctx, file),
      title: ar ? seo.titleAr : seo.titleEn,
      description, ...productIn(page, ctx, lang, description),
      ...(page.key === 'home' ? { home: true, homeLabel: ctx.brand }
        : { crumbs: [[ctx.brand, urlOf(ctx.pages[0].files[lang])],
          [ar ? seo.titleAr : page.name, urlOf(file)]] }),
      // the page's own share card (share.mjs)
      ...shareOf(page, lang, ctx),
      ...(ctx.languages.length > 1 && !page.englishOnly
        ? { alternates: [...ctx.languages.map((l) => [l,
          urlOf(page.files[l])]), ['x-default', urlOf(page.files.en)]] }
        : {}) };
  });
  const home = pages[0];
  return { origin: ctx.origin, now: uaeToday(),
    name: ctx.brand, brand: ctx.brand, summary: home.description, facts: [],
    org: orgOf(ctx), pages };
}

/** Renders and writes the site; returns Map file -> faults. */
export async function composeSite(ctx, plan, { check, harden }) {
  const list = targets(plan);
  const faults = new Map();
  for (const t of list) faults.set(t.file, await writeOne(t, ctx, check));
  if ([...faults.values()].some((f) => f.length)) return faults;
  if (ctx.origin) {
    await drawCards(ctx, list);
    applyTechnicalLayer(ctx.out, siteSpec(ctx, list));
  } else applyPageBasics(ctx.out);
  const said = writeFacts(ctx.out, { origin: ctx.origin, brand: ctx.brand,
    facts: ctx.siteFacts }, list.filter((t) => !t.page.legal)
    .map((t) => ({ file: t.file, key: t.page.key, lang: t.lang,
      url: urlOf(t.file),
      description: t.page.doc[t.lang].lead.find((n) => n.k === 'p')?.t })));
  for (const [file, bad] of said) faults.set(file, bad);
  if (said.size) return faults;
  // our own page, over the technical layer's bare one
  fs.writeFileSync(path.join(ctx.out, '404.html'),
    `${rootUrls(notFoundPage(ctx))}\n`);
  if (ctx.server) fs.writeFileSync(serverFile(ctx.out),
    `${JSON.stringify(ctx.server, null, 1)}\n`);
  if (ctx.needs?.length) fs.writeFileSync(path.join(ctx.out, NEEDS_FILE),
    `${JSON.stringify({ missing: ctx.needs }, null, 1)}\n`);
  frontDoor(ctx);
  const step = harden === false ? null : harden ?? hardenSite;
  // the icons are cut from the client's own mark, never a drawn letter
  if (step) await step(ctx.out, { name: ctx.brand, origin: ctx.origin,
    logo: ctx.icon, direction: ctx.direction });
  return faults;
}
