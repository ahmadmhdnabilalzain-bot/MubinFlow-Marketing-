// The page a wrong address gets: the site's own header and footer, what
// happened in plain words, and each language's home and contact by name.
// It is served at any address, so it is one page holding both languages.
import fs from 'node:fs';
import { oneScale } from './corners.mjs';
import { esc, isolateLatin } from './html.mjs';
import { urlOf } from './inputs.mjs';
import { keepNames } from './names.mjs';
import { footer, header, navLabel } from './render.mjs';
import { vars } from './theme.mjs';
import { said } from './ui-words.mjs';

const css = (name) => fs.readFileSync(new URL(name, import.meta.url), 'utf8');

/** The home and contact pages, each named as the signed menu names it. */
function ways(ctx, lang, quiet) {
  const contact = ctx.pages.find((p) => p.key === ctx.formKey);
  return [ctx.pages[0], contact].filter(Boolean).map((page, i) => {
    const url = urlOf(page.files[lang]);
    const signed = ctx.first?.menu?.find((m) => (i ? m.to.split('#')[0]
      .endsWith(page.key) : m.to === '/'))?.[lang];
    const look = quiet ? '' : ` class="btn${i ? ' alt' : ''}"`;
    return `<a${look} href="${url}">${
      esc(signed ?? navLabel(page, lang))}</a>`;
  }).join('\n');
}

/** One language's words and ways; a line with no approved Arabic is
 * left out, never written here. */
function part(ctx, lang, tag) {
  const title = said(ctx.words, lang, 'notFoundTitle');
  const text = said(ctx.words, lang, 'notFoundText');
  const own = lang === 'ar' ? ' lang="ar" dir="rtl"' : '';
  const quiet = !title && !text;
  const out = `<div class="nf-say${quiet ? ' nf-quiet' : ''}"${own}>\n${title
    ? `<${tag}>${esc(title)}</${tag}>\n` : ''}${text
    ? `<p>${esc(text)}</p>\n` : ''}<div class="acts">\n${
    ways(ctx, lang, quiet)}\n</div>\n</div>`;
  return lang === 'ar' ? isolateLatin(out) : out;
}

export function notFoundPage(ctx) {
  const page = { key: '404', files: ctx.pages[0].files };
  const style = [vars(ctx.theme), css('base.css'),
    ctx.systemCss ? oneScale(ctx.systemCss) : '', css('pages/frame.css'),
    css('not-found.css')].filter(Boolean).join('\n');
  const [first, second] = ctx.languages;
  const both = second ? `\n${part(ctx, second, 'h2')}` : '';
  const dir = first === 'ar' ? 'rtl' : 'ltr';
  const title = first === 'en' ? 'Page not found'
    : said(ctx.words, first, 'notFoundTitle') ?? '404';
  const html = `<!doctype html>\n<html lang="${first}" dir="${dir}">\n`
    + '<head>\n<meta charset="utf-8">\n<meta name="viewport" '
    + 'content="width=device-width,initial-scale=1">\n<meta name="robots" '
    + `content="noindex">\n<title>${esc(title)} | ${esc(ctx.brand)}`
    + `</title>\n<style>\n${style}\n</style>\n</head>\n`
    + `<body class="p-404">\n<a class="skip" href="#main">${
      esc(ctx.words[first].skip)}</a>\n${header(page, first, ctx)}\n`
    + '<main id="main" class="nf">\n<p class="nf-code" aria-hidden="true">'
    + `404</p>\n<div class="nf-both">\n${part(ctx, first, 'h1')}${both}\n`
    + `</div>\n</main>\n${footer(page, first, ctx)}\n</body>\n</html>\n`;
  return keepNames(html, ctx.names ?? []);
}
