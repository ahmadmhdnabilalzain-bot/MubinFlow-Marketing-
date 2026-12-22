// The contact form of the brief, bound by the existing handler
// (site-form-bind.mjs). Its words come from the gated client line store.
import { esc, mount } from './html.mjs';

const field = (lang, u, key, type, extra) => `<label>${esc(u[key])}`
  + (type === 'textarea'
    ? `<textarea name="${key}" ${extra}></textarea>`
    : `<input type="${type}" name="${key}" ${extra}>`) + '</label>';

/** The form section; `n` is the section number, h the heading node. */
export function formSection(lang, u, n, heading, paras) {
  const english = u.english?.some((id) => id.startsWith('site-forms.'));
  const own = english ? ' lang="en" dir="ltr"' : '';
  const inner = `<form id="contact"${own}>\n${[
    field(lang, u, 'name', 'text', 'autocomplete="name" required'),
    field(lang, u, 'email', 'email', 'autocomplete="email" required'),
    field(lang, u, 'phone', 'tel', 'autocomplete="tel"'),
    field(lang, u, 'message', 'textarea', 'required')].join('\n')}\n`
    + `<label class="consent"><input type="checkbox" name="consent" `
    + `value="yes" required><span>${esc(u.consent)}</span></label>\n`
    + `<label class="hp">${esc(u.trap)}<input type="text" name="website" `
    + 'tabindex="-1" autocomplete="off"></label>\n'
    + `<button class="btn" type="submit">${esc(u.send)}</button>\n</form>`;
  return `<section class="sec form" id="s${n}">\n<div class="wrap">\n<div>`
    + `${heading}\n${paras}</div>\n${mount('site-form', { lang }, inner)}`
    + '\n</div>\n</section>';
}
