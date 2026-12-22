// Contact: the form first. Its fields are the ones the filed Privacy text
// names (name, e-mail, message, the subject chosen) and every word of it
// is website-copy's.
import { slug } from './slug.mjs';
import { esc } from '../html.mjs';
import { wordsOf } from './words-of.mjs';

/** The server writes the subject above the message, so the box takes
 * that much less than the form handler's 2000. */
export const MESSAGE_MAX = 1900;

export const contactFaults = (page, ctx) => (ctx.contactForm ? [] : [
  `website-copy holds no contactForm: page "${page.name}" cannot be built`]);

const input = (id, label, type, auto) => `<label for="f-${id}">${
  esc(label)}</label>\n<input id="f-${id}" name="${id}" type="${type}" `
  + `autocomplete="${auto}" required maxlength="120">`;

const list = (id, label, options) => `<label for="f-${id}">${
  esc(label)}</label>\n<span class="ct-list"><select id="f-${id}" name="${
  id}">${options.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`)
    .join('')}</select></span>`;

/** The subject chosen: a product (or a privacy request) and, for a
 * product, a demo or an enquiry. */
function subject(w, lang, groups) {
  const products = groups.map((g) => [slug(g.product.en), g.product[lang]]);
  return `${list('product', w.product[lang], [...products,
    ['privacy-request', w.privacy[lang]]])}\n<div class="ct-kind">\n${
    list('kind', w.question[lang],
      ['demo', 'enquiry'].map((k) => [k, w[k][lang]]))}\n</div>`;
}

function form(w, lang, ctx) {
  const id = ctx.formKey;
  const state = (k) => `<p class="ct-state" data-state="${k}" hidden>${
    esc(w[k][lang])}</p>`;
  return `<form id="contact" class="ct-form" action="/api/forms/${id}" `
    + `method="post" data-handler="site-forms" data-mf-block="contact-form" `
    + `data-form="${id}" data-lang="${lang}">\n${
      input('name', w.name[lang], 'text', 'name')}\n${
      input('email', w.email[lang], 'email', 'email')}\n${
      subject(w, lang, ctx.first.groups)}\n`
    + `<label for="f-message">${esc(w.message[lang])}</label>\n<textarea `
    + `id="f-message" name="message" rows="5" required maxlength="${
      MESSAGE_MAX}">`
    // the box is drawn beside its input, which fills the whole target
    + '</textarea>\n<label class="ct-consent"><span class="ct-box">'
    + '<input type="checkbox" name="consent" value="yes" required><i></i>'
    + `</span> <span>${esc(w.consent[lang])}</span></label>\n`
    // a field no person sees; a filled one is a machine
    + '<input class="ct-trap" name="website" tabindex="-1" '
    + 'autocomplete="off" aria-hidden="true">\n'
    + `<button class="btn" type="submit">${esc(w.send[lang])}</button>\n`
    + `<div aria-live="polite">${state('invalid')}${state('failed')}`
    + `${state('success')}</div>\n</form>`;
}

/** The headline and intro, the form, then each question ruled off; on a
 * phone in that order, so the form is at hand. */
export function contactBody(page, lang, ctx) {
  const doc = page.doc[lang];
  const more = doc.sections.map((s) => `<div class="ct-q">\n${wordsOf(s)}\n`
    + '</div>').join('\n');
  return `<section class="pl ct">\n<div class="ct-say">\n${
    wordsOf(doc.lead)}\n</div>\n${form(ctx.contactForm, lang, ctx)}\n`
    + `<div class="ct-more">\n${more}\n</div>\n</section>`;
}
