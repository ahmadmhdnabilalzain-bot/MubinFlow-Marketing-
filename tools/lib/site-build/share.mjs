// The picture a shared link shows: one 1200x630 card per page and
// language, drawn from code and photographed by the builder's Chromium.
// The site's ground, its wordmark, the page's title line and one near
// view of that page's product screen.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchQa } from '../site-qa.mjs';
import { installFonts } from '../site-fonts.mjs';
import { esc, isolateLatin } from './html.mjs';
import { leadScreens, productOf } from './pages/product-facts.mjs';
import { screenIn } from './pages/panel.mjs';
import { kindOf } from './pages/kind.mjs';
import { vars } from './theme.mjs';

export const CARD = [1200, 630];
const MAX_BYTES = 300 * 1024;

export const cardFile = (page, lang) => `assets/share-${lang}-${
  page.key.replace(/[^a-z0-9-]+/gi, '-')}.jpg`;

/** The page's title line: its first heading, else its title. */
export const titleLine = (page, lang) => page.doc[lang].lead
  .find((n) => n.k === 'h1')?.t
  ?? page.copy.text[lang].seoTitle;

/** The product screen a page itself shows: its own product's; on the
 * home page and About, a product's first. Any other page (a legal text,
 * the form) shows none, so its card borrows none. */
export function screenOf(page, lang, ctx) {
  const kind = ctx.first ? kindOf(page, ctx) : null;
  const shows = page.key === 'home' || kind === 'about'
    || kind === 'product';
  if (!shows) return null;
  const id = (kind === 'product' ? productOf(page, ctx).screens[0]
    : ctx.first && leadScreens(ctx)[0]?.id)
    ?? Object.keys(ctx.screens)[0];
  // only a capture made in Arabic is read from its right-hand side
  return id ? { ...screenIn(ctx, id, lang),
    rtl: lang === 'ar' && Boolean(ctx.screens[`${id}-ar`]) } : null;
}

/** The head fields of a page's card, for the technical layer. */
export const shareOf = (page, lang, ctx) => ({
  image: `/${cardFile(page, lang)}`, imageSize: CARD,
  imageAlt: `${ctx.brand}: ${titleLine(page, lang)}` });

const style = (ctx, fonts) => `${vars(ctx.theme)}
${fonts.join('\n').replaceAll('url(/fonts/', 'url(fonts/')}
*{box-sizing:border-box;margin:0;padding:0}
html{overflow:hidden}
body{inline-size:1200px;block-size:630px;overflow:hidden;position:relative;
background:var(--bg);color:var(--ink);
font-family:${(ctx.typeface ?? []).map((f) => f.family)
  .concat('system-ui', 'sans-serif').join(',')}}
body::before{content:"";position:absolute;inset:0;
background:radial-gradient(55% 70% at 85% 0,var(--glow),transparent 70%)}
html[dir=rtl] body::before{transform:scaleX(-1)}
.say{position:absolute;inset-block:64px;inset-inline-start:64px;
inline-size:470px;display:flex;flex-direction:column;
justify-content:space-between;align-items:flex-start}
.mark{block-size:34px;inline-size:auto}
.name{font-size:36px;font-weight:600}
h1{font-size:60px;line-height:1.08;letter-spacing:-.03em;font-weight:600;
text-wrap:balance;overflow-wrap:break-word;max-inline-size:100%}
html[lang=ar] h1{line-height:1.45;letter-spacing:0}
.rule{inline-size:72px;block-size:5px;background:var(--accent)}
.shot{position:absolute;inset-inline-start:590px;inset-block:76px -20px;
inline-size:720px;border:1px solid var(--line);border-radius:18px;
background:var(--raised);padding:9px;overflow:hidden;
box-shadow:0 40px 100px -30px rgb(0 0 0/.7)}
html[dir=rtl] .shot:not(:has(.rtl)){left:48px;right:auto;
inline-size:562px}
.view{direction:ltr;inline-size:100%;block-size:100%;overflow:hidden;
border-radius:10px;
position:relative}
.view img{position:absolute;inset-block-start:0;inline-size:1080px;
left:0}
.view img.rtl{left:auto;right:0}
/* no screen of its own: the title is the picture */
.type .say{inline-size:1072px}
.type h1{font-size:112px;max-inline-size:9.5em;line-height:1.02}
html[lang=ar] .type h1{line-height:1.4}
.type .rule{inline-size:160px}`;

/** The card as one document, its files named beside it in `out`. */
export function cardHtml(page, lang, ctx, fonts) {
  const shot = screenOf(page, lang, ctx);
  const title = titleLine(page, lang);
  const mark = ctx.mark ? `<img class="mark" src="${ctx.mark.src}" alt="">`
    : `<p class="name">${esc(ctx.brand)}</p>`;
  const view = shot ? `<div class="shot"><div class="view"><img class="${
    shot.rtl ? 'rtl' : ''}" src="${shot.src}" alt=""></div></div>` : '';
  const html = `<!doctype html>\n<html lang="${lang}" dir="${lang === 'ar'
    ? 'rtl' : 'ltr'}">\n<head><meta charset="utf-8">\n<style>\n${
    style(ctx, fonts)}\n</style></head>\n<body${shot ? '' : ' class="type"'
    }>\n<div class="say">${mark}`
    + `\n<h1>${esc(title)}</h1>\n<div class="rule"></div></div>\n${view}\n`
    + '</body></html>\n';
  return lang === 'ar' ? isolateLatin(html) : html;
}

/** A long title is set smaller until it stands within the card. */
const fit = () => {
  const h = document.querySelector('h1');
  const say = document.querySelector('.say');
  let size = parseFloat(getComputedStyle(h).fontSize);
  while (size > 30 && (say.scrollHeight > say.clientHeight
    || h.scrollWidth > h.clientWidth
    || h.offsetHeight > 330)) h.style.fontSize = `${size -= 2}px`;
};

async function photograph(tab, file) {
  for (let quality = 90; quality > 40; quality -= 10) {
    const buf = await tab.screenshot({ type: 'jpeg', quality });
    if (buf.length <= MAX_BYTES || quality <= 50) {
      fs.writeFileSync(file, buf);
      return;
    }
  }
}

/** Draws the card of every (page, language) of `list` into the site. */
export async function drawCards(ctx, list) {
  const fonts = installFonts(ctx.out, ctx.languages.includes('ar'), null,
    ctx.typeface ?? null).css;
  fs.mkdirSync(path.join(ctx.out, 'assets'), { recursive: true });
  const draft = path.join(ctx.out, 'share-card.draft.html');
  const browser = await launchQa();
  try {
    const tab = await browser.newPage({ viewport: { width: CARD[0],
      height: CARD[1] } });
    for (const { page, lang } of list) {
      fs.writeFileSync(draft, cardHtml(page, lang, ctx, fonts));
      await tab.goto(pathToFileURL(draft).href);
      await tab.evaluate(() => document.fonts.ready.then(() => true));
      await tab.evaluate(fit);
      await photograph(tab, path.join(ctx.out, cardFile(page, lang)));
    }
  } finally {
    await browser.close();
    fs.rmSync(draft, { force: true });
  }
}
