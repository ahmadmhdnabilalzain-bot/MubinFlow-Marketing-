// Direction and strings. ?lang=ar flips the whole document once.
import { STR } from './strings.js';

const q = new URLSearchParams(location.search);
export const lang = q.get('lang') === 'ar' ? 'ar' : 'en';

export function applyLang() {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const dict = STR[lang];
  document.querySelectorAll('[data-t]').forEach((el) => {
    const v = dict[el.dataset.t];
    if (v === undefined) console.warn('missing string', el.dataset.t);
    else el.innerHTML = v;
  });
}
