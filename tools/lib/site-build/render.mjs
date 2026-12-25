// Code renders every page from the design and the signed words; the
// same design with the Arabic words is the Arabic page.
import fs from 'node:fs';
import path from 'node:path';
import { arabicCss } from './arabic-css.mjs';
import { oneScale } from './corners.mjs';
import { esc, isolateLatin } from './html.mjs';
import { hero, section } from './layouts.mjs';
import { autoBlock, BLOCKS, blockCss } from './blocks/index.mjs';
import { picturesOf } from './blocks/shots.mjs';
import { kindOf } from './pages/kind.mjs';
import { indexFooter } from './blocks/footer.mjs';
import { formSection } from './form.mjs';
import { stageHero } from './stage.mjs';
import { storyHome } from './story/home.mjs';
import { storyCss, toldHome } from './story/styles.mjs';
import { stageBelow, stageClose } from './stage-scenes.mjs';
import { vars } from './theme.mjs';
import { composed } from './pages/index.mjs';
import { homeCount } from './pages/clicks.mjs';
import { socialRow } from './social.mjs';
import { mediaCss, withMedia } from './media.mjs';
import { APP_PENDING, withPendingMark } from './pages/needs.mjs';
import { isClientApp } from '../site-cta.mjs';
import { keyOf, urlOf } from './inputs.mjs';

const BASE = path.join(path.dirname(new URL(import.meta.url).pathname),
  'base.css');
const STAGE = ['stage.css', 'scenes.css', 'stage-flow.css'].map((f) =>
  path.join(path.dirname(BASE), f));
const other = (lang) => (lang === 'en' ? 'ar' : 'en');

/** The page the contact form sits on: the brief's contact page. */
export const formPageKey = (pages) => (pages.find((p) => /contact/i
  .test(p.name)) ?? pages.find((p) => /form|enquir/i.test(
  `${p.action} ${p.purpose}`)))?.key;

/** A copy destination as a link on this site; null when it points
 * nowhere. */
export function linkOf(dest, lang, ctx) {
  const d = String(dest).trim();
  if (isClientApp(d)) return ctx.clientApp || APP_PENDING;
  if (/^(https?:|mailto:|tel:)/i.test(d)) return d;
  const form = ctx.pages.find((p) => p.key === ctx.formKey);
  if (/^#(form|contact)$/i.test(d)) return form
    ? `${urlOf(form.files[lang])}#contact` : null;
  // a query (which product is asked about) travels with the address
  const [, path, query = ''] = /^([^?#]*)(\?[^#]*)?/.exec(d);
  const page = ctx.pages.find((p) => p.key === keyOf(path));
  if (!page) return null;
  const at = d.endsWith('#form') && page === form ? '#contact' : '';
  return `${urlOf(page.files[lang])}${query}${at}`;
}

/** Every call to action that points nowhere. */
export function linkFaults(ctx) {
  return ctx.pages.flatMap((p) => p.copy.callsToAction
    .filter((c) => linkOf(c.destination, ctx.languages[0], ctx)
      === null)
    .map((c) => `website-copy page "${p.name}": the action "${c.label.en}" `
      + `goes to "${c.destination}", which is not a page of the brief`));
}

/** The short name of a page in the menu: the brief's in English, the
 * first part of the copy's own Arabic title in Arabic. */
export function navLabel(page, lang) {
  if (lang === 'en') return page.name;
  return page.copy.text.ar.seoTitle.split(/\s+[|–—-]\s+|[:،]\s/)[0].trim();
}

export const actionsOf = (page, lang, ctx) => {
  const links = page.copy.callsToAction.map((c, i) => `<a class="btn${
    i ? ' alt' : ''}" href="${esc(linkOf(c.destination, lang, ctx))}">${
    esc(c.label[lang])}</a>`);
  return links.length ? `<div class="acts">${links.join('')}</div>` : '';
};

/** The switch to the same page in the other language. */
function langLink(page, lang, ctx) {
  const o = other(lang);
  return ctx.languages.includes(o) && !page.englishOnly
    ? `<a class="lang" lang="${o}" hreflang="${o}" href="${
      urlOf(page.files[o])}">${esc(ctx.switchWords?.[o]
      ?? ctx.words[lang].other)}</a>` : '';
}

/** The wordmark is above the fold at every width (a hero screen is not,
 * once a phone stacks it under the words), so it is fetched first. */
export function header(page, lang, ctx) {
  const u = ctx.words[lang];
  const own = ctx.first?.menu?.map((m) => `<a href="${
    esc(linkOf(m.to.split('#')[0] || '/', lang, ctx) ?? '')}${
    m.to.includes('#') ? `#${m.to.split('#')[1]}` : ''}">${esc(m[lang])}</a>`)
    .join('\n');
  const nav = own ?? ctx.pages.filter((p) => p.key !== 'home' && !p.legal)
    .map((p) => `<a href="${urlOf(p.files[lang])}"${p.key === page.key
      ? ' aria-current="page"' : ''}>${esc(navLabel(p, lang))}</a>`)
    .join('\n');
  const home = ctx.pages[0].files[lang];
  const brand = ctx.mark ? `<img src="${ctx.mark.src}" width="${ctx.mark.w}" `
    + `height="${ctx.mark.h}" alt="${esc(ctx.brand)}" fetchpriority="high">`
    : esc(ctx.brand);
  const to = langLink(page, lang, ctx);
  return `<header class="top"><div class="wrap">\n<a class="mark" `
    + `href="${urlOf(home)}">${brand}</a>\n<button type="button" class="menu" `
    + `popovertarget="site-menu">${esc(u.menu)}</button>\n<nav class="nav" `
    + `id="site-menu" popover `
    + `aria-label="${esc(u.pages)}">\n${nav}\n</nav>\n${to}\n</div></header>`;
}

/** The numbers the client gave for its site, as menu links. They join
 * the footer's menu: the footer places its paragraphs by position. */
export function reachLinks(facts) {
  const { enquiryWhatsapp: chat, callPhone: call } = facts ?? {};
  const tel = call && (call.startsWith('971') ? `+${call}` : call);
  return [chat && { href: `https://wa.me/${chat}`, attrs: '',
    label: 'WhatsApp' },
  call && { href: `tel:${tel}`, attrs: ' dir="ltr"', label: tel }]
    .filter(Boolean);
}

export function footer(page, lang, ctx) {
  const lines = ctx.pages[0].doc[lang].footer.map((t) => `<p>${esc(t)}</p>`);
  // the wordmark is the way home; the menu names the other pages
  // an English-only page is named as such (its Arabic title says so)
  // a staged site's footer carries the legal pages; the menu the rest
  const listed = ctx.pages.filter((p) => (ctx.first ? p.legal
    : p.key !== 'home')).map((p) => ({ href: urlOf(p.files[lang]),
    attrs: lang === 'ar' && p.englishOnly ? ' hreflang="en"' : '',
    label: navLabel(p, lang) })).concat(reachLinks(ctx.facts));
  const change = ctx.first ? langLink(page, lang, ctx) : '';
  if (ctx.footer === 'index') {
    return indexFooter({ links: listed, brand: ctx.brand,
      direction: ctx.direction,
      extra: `${change}\n${socialRow(ctx.social)}\n${lines.join('\n')}` });
  }
  const links = listed.map((l) => `<a href="${l.href}"${l.attrs}>${
    esc(l.label)}</a>`);
  return `<footer class="foot"><div class="wrap">\n<nav class="nav">${
    links.join('\n')}${change}</nav>\n${
    socialRow(ctx.social)}\n${lines.join('\n')}\n</div></footer>`;
}

function body(page, lang, plan, ctx) {
  const doc = page.doc[lang];
  const made = composed(page, lang, ctx, (d) => linkOf(d, lang, ctx));
  if (made) return made.body;
  const acts = actionsOf(page, lang, ctx);
  // a screen is shown once on a page: repeated it reads as filler, and
  // the image step decides how a file loads once, by its name
  const used = new Set();
  const screen = (id) => {
    if (!id || used.has(id)) return null;
    used.add(id);
    return ctx.screens[id];
  };
  if (page.key === 'home' && ctx.first) {
    const p = { lang, first: ctx.first, screens: ctx.screens,
      direction: ctx.direction,
      links: ctx.first.groups.map((g) => linkOf(g.to, lang, ctx) ?? '') };
    // each product's own page, where the brief has one
    p.about = ctx.first.groups.map((g, i) => linkOf(`/${keyOf(g.product.en
      .split(' - ').pop())}`, lang, ctx) ?? p.links[i]);
    p.count = (group) => homeCount(group, ctx);
    if (toldHome(ctx)) {
      return storyHome(doc, { ...p, stories: ctx.stories, words: ctx.words,
        english: page.doc.en.sections, lines: Object.assign({},
          ...ctx.first.groups.map((g) => g.lines)) }, ctx.home);
    }
    return [stageHero(doc.lead, p),
      // the English copy decides each section's shape for both languages
      stageBelow(doc.sections, { ...p, english: page.doc.en.sections },
        doc.lead, ctx.home),
      stageClose(p, ctx.home)].join('\n');
  }
  const parts = [hero(doc.lead, { layout: plan.hero, acts,
    screen: screen(plan.heroScreen) })];
  let flip = false;
  doc.sections.forEach((nodes, i) => {
    const s = plan.sections[i];
    const own = s.layout === 'band' || s.html?.includes('{{actions}}')
      ? actionsOf(page, lang, ctx) : '';
    const shot = screen(s.screen);
    const needs = s.layout === 'showcase'
      || BLOCKS[s.layout]?.screen === 'required';
    const layout = needs && !shot ? 'prose' : s.layout;
    // a screen already shown leaves its slot empty
    parts.push(section(nodes, { layout, html: s.html, screen: shot,
      acts: own, accent: ctx.theme.accent, n: i + 1, flip, lang,
      filed: ctx.filed, direction: ctx.direction,
      pics: picturesOf(layout, page.doc.en.sections[i], { screen: shot,
        filed: ctx.filed }, ctx.screens),
      model: ctx.model }));
    if (layout === 'showcase') flip = !flip;
  });
  if (page.key === ctx.formKey) parts.push(formSection(lang, ctx.words[lang],
    doc.sections.length + 1, '', ''));
  return parts.join('\n');
}

const alternates = (page, ctx) => (ctx.origin && ctx.languages.length > 1
  && !page.englishOnly
  ? [...ctx.languages, 'x-default'].map((l) => {
    const file = page.files[l === 'x-default' ? ctx.languages[0] : l];
    return `<link rel="alternate" hreflang="${l}" href="${ctx.origin}${
      urlOf(file)}">`;
  }).join('\n') : '');

/** The blocks a page places: the plan's, or a product page's lists. */
export const placedOn = (page, plan, ctx) => (kindOf(page, ctx)
  === 'product' ? page.doc.en.sections.map(autoBlock).filter(Boolean)
  : (plan?.sections ?? []).map((s) => s.layout));

/** One page as a whole document. */
export function renderPage(page, lang, plan, ctx) {
  const { seoTitle: title, seoDescription: desc } = page.copy.text[lang];
  const fit = (c) => (lang === 'ar' ? arabicCss(oneScale(c))
    : oneScale(c));
  const css = [vars(ctx.theme), fs.readFileSync(BASE, 'utf8'),
    ...(page.key === 'home' && ctx.first && !toldHome(ctx)
      ? STAGE.map((f) => fs.readFileSync(f, 'utf8')) : []),
    storyCss(page, ctx),
    composed(page, lang, ctx, (d) => linkOf(d, lang, ctx))?.css ?? '',
    blockCss(placedOn(page, plan, ctx), ctx.theme, ctx.footer,
      ctx.direction),
    ctx.media?.pages.includes(page.key) ? mediaCss() : '',
    fit(ctx.systemCss), plan.css ? `.p-${page.key}{\n${fit(plan.css)}\n}` : '']
    .filter(Boolean).join('\n');
  const doc = `<!doctype html>\n<html lang="${lang}" dir="${lang === 'ar'
    ? 'rtl' : 'ltr'}">\n<head>\n<meta charset="utf-8">\n<meta name=`
    + '"viewport" content="width=device-width,initial-scale=1">\n'
    + `<title>${esc(title)}</title>\n<meta name="description" content="${
      esc(desc)}">\n${alternates(page, ctx)}\n<style>\n${css}\n</style>\n`
    + `</head>\n<body class="p-${page.key}">\n<a class="skip" href="#main">${
      esc(ctx.words[lang].skip)}</a>\n${header(page, lang, ctx)}\n`
    + `<main id="main">\n${withMedia(body(page, lang, plan, ctx), page, ctx)}\n`
    + '</main>\n'
    + `${footer(page, lang, ctx)}\n</body>\n</html>\n`;
  const out = withPendingMark(doc);
  return lang === 'ar' ? isolateLatin(out) : out;
}
