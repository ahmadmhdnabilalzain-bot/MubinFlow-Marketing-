// One page per section block, as the maker would write it, in English
// and in Arabic: shared by the section tests and the live proof.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from '../../lib/web-assemble.mjs';

// a flat 8 x 5 picture, the shape of the pictures the pages declare
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAFCAIAAAD38zoCAAAA'
  + 'D0lEQVR4nGOYiQMw0EECAIPoR7nUfrBkAAAAAElFTkSuQmCC', 'base64');
export const FILES = ['assets/before.png', 'assets/after.png'];
export const IDS = ['bento-grid', 'compare-slider', 'stat-count',
  'open-hours', 'contact-bar', 'card-rail', 'hero', 'price-table',
  'testimonials', 'process-steps', 'faq', 'site-footer', 'contact-location',
  'compare-table'];

// a stand-in client's own quotes and prices, as an order would file them
export const ON_FILE = {
  testimonials: [
    { quote: 'They saw my son the same week.', by: 'Mariam A.', agreed: true },
    { quote: 'Clear answers, no waiting.', by: 'Omar K.', agreed: true },
    { quote: 'رأوا ابني في الأسبوع نفسه.', by: 'مريم', agreed: true },
    { quote: 'إجابات واضحة بلا انتظار.', by: 'عمر', agreed: true }],
  prices: [{ item: 'Check-up', price: 'AED 150' },
    { item: 'Cleaning', price: 'AED 250' },
    { item: 'فحص', price: '150 درهم' },
    { item: 'تنظيف', price: '250 درهم' }],
};

export const WORDS = {
  en: { h: 'Marsa Clinic', card: 'Service', line: 'Seen the same week.',
    open: 'Open now until {time}', shut: 'Closed now', call: 'Call us',
    chat: 'WhatsApp', map: 'Directions', before: 'Teeth before',
    after: 'Teeth after', years: 'years in Deira' },
  ar: { h: 'عيادة المرسى', card: 'خدمة', line: 'موعد في الأسبوع نفسه.',
    open: 'مفتوح الآن حتى {time}', shut: 'مغلق الآن', call: 'اتصل بنا',
    chat: 'واتساب', map: 'الاتجاهات', before: 'الأسنان قبل',
    after: 'الأسنان بعد', years: 'سنة في ديرة' },
};
const cards = (t, n) => Array.from({ length: n }, (_, i) => '<article>'
  + `<h3>${t.card} ${i + 1}</h3><p>${t.line}</p></article>`).join('');
const day = (d, a, b) => `<li data-day="${d}" data-open="${a}" `
  + `data-close="${b}">${d} ${a} - ${b}</li>`;

const figures = (t, ar) => ON_FILE.testimonials
  .filter((q) => /[\u0600-\u06ff]/.test(q.quote) === ar)
  .map((q) => `<figure><blockquote><p>${q.quote}</p></blockquote>`
    + `<figcaption><cite>${q.by}</cite></figcaption></figure>`).join('');
const isAr = (t) => t === WORDS.ar;
const plans = (ar) => ON_FILE.prices
  .filter((p) => /[\u0600-\u06ff]/.test(p.item) === ar)
  .map((p) => `<li data-plan><h3>${p.item}</h3><p data-price>${p.price}</p>`
    + '<a href="tel:+97140000000">+971 4 000 0000</a></li>').join('');

export const INNER = {
  hero: (t) => `<h2>${t.h}</h2><p>${t.line}</p><a href="tel:+97140000000">`
    + `${t.call}</a><a href="#blk">${t.map}</a><img src="${FILES[0]}" `
    + `alt="${t.before}" width="800" height="500">`,
  'price-table': (t) => `<h2>${t.card}</h2><ul>${plans(isAr(t))}</ul>`,
  testimonials: (t) => `<h2>${t.card}</h2>${figures(t, isAr(t))}`,
  'process-steps': (t) => `<h2>${t.card}</h2><ol>`
    + [1, 2, 3].map(() => `<li><h3>${t.card}</h3><p>${t.line}</p></li>`)
      .join('') + '</ol>',
  faq: (t) => `<h2>${t.card}</h2>` + [t.call, t.map].map((q) => '<details>'
    + `<summary>${q}</summary><p>${t.line}</p></details>`).join(''),
  'site-footer': (t) => `<div><h2>${t.h}</h2><p>${t.line}</p></div><nav>`
    + `<a href="#blk">${t.call}</a><a href="#blk">${t.map}</a></nav>`
    + `<p><small>${t.h}</small></p>`,
  'contact-location': (t) => `<div><h2>${t.map}</h2><address>${t.h}<br>`
    + `${t.line}</address></div><div><a href="tel:+97140000000">${t.call}`
    + `</a><a href="https://maps.google.com/?q=Deira">${t.map}</a></div>`,
  'compare-table': (t) => `<table><caption>${t.card}</caption><thead><tr>`
    + `<th></th><th>${t.call}</th><th>${t.chat}</th><th>${t.map}</th></tr>`
    + `</thead><tbody>` + [1, 2].map((n) => `<tr><th>${t.card} ${n}</th>`
    + `<td>${t.line}</td><td>${t.line}</td><td>${t.line}</td></tr>`).join('')
    + '</tbody></table>',
  'bento-grid': (t) => cards(t, 6),
  'card-rail': (t) => cards(t, 8),
  'compare-slider': (t) => `<img src="${FILES[0]}" alt="${t.before}" `
    + `width="800" height="500"><img src="${FILES[1]}" alt="${t.after}" `
    + 'width="800" height="500">',
  'stat-count': (t) => `<p><b data-count>12</b> <span>${t.years}</span></p>`
    + `<p><b data-count>4,500+</b> <span>${t.card}</span></p>`
    + `<p><b data-count>٩٨٪</b> <span>${t.line}</span></p>`,
  'open-hours': (t) => `<p data-state data-open-word="${t.open}" `
    + `data-closed-word="${t.shut}"></p><ul>${day('sun', '09:00', '21:00')}`
    + `${day('thu', '09:00', '21:00')}${day('fri', '17:00', '01:00')}`
    + '<li data-day="sat" data-closed>sat</li></ul>',
  'contact-bar': (t) => `<a href="tel:+97140000000">${t.call}</a>`
    + `<a href="https://wa.me/97140000000">${t.chat}</a>`
    + `<a href="https://maps.google.com/?q=Deira">${t.map}</a>`,
};

export const pageOf = (id, lang, inner = INNER[id](WORDS[lang]), props = {}) =>
  `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl'
    : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="`
  + `width=device-width,initial-scale=1"><title>${WORDS[lang].h}</title></head>`
  + '<body style="margin:0;font:16px/1.5 system-ui;color:#14181f;'
  + `background:#fff"><main style="padding:16px"><h1>${WORDS[lang].h}</h1>`
  + `<div data-mf-block="${id}" data-mf-props='${JSON.stringify(props)}' `
  + `id="blk">${inner}</div></main></body></html>`;

/** Builds one page; returns the assembler's answer and its folder. */
export async function build(id, lang, inner, props, onFile = ON_FILE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  for (const f of FILES) fs.writeFileSync(path.join(dir, f), PNG);
  const r = await assemble(pageOf(id, lang, inner, props),
    { dir, files: FILES, onFile });
  return { r, dir };
}
