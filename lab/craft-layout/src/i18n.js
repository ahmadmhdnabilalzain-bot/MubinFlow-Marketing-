// Tiny EN/AR switch. data-ar is developer-authored markup, never URL or
// user input; the URL only selects between 'en' and 'ar'.
// Tiny EN/AR switch. Elements carry data-ar (inner HTML). Latin product
// names inside Arabic strings are wrapped in <bdi dir="ltr">.
const KEY = 'lang';

export function setLang(lang, push = true) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-ar]').forEach((el) => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === 'ar' ? el.dataset.ar : el.dataset.en;
  });
  document.querySelectorAll('.seg [data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  if (push) {
    const u = new URL(location.href);
    lang === 'ar' ? u.searchParams.set(KEY, 'ar') : u.searchParams.delete(KEY);
    history.replaceState(null, '', u);
  }
}

export function initLang() {
  const q = new URLSearchParams(location.search).get(KEY);
  document.querySelectorAll('.seg [data-lang]').forEach((b) =>
    b.addEventListener('click', () => setLang(b.dataset.lang)));
  if (q === 'ar') setLang('ar', false);
}

// Only show one beat: ?only=3 (used by the phone audit frames).
export function initOnly() {
  const n = new URLSearchParams(location.search).get('only');
  if (!n) return;
  document.querySelectorAll('[data-beat]').forEach((b) => {
    if (b.dataset.beat !== n) b.remove();
  });
  document.querySelectorAll('.demo-bar').forEach((b) => b.remove());
}
