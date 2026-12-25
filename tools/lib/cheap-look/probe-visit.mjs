// The facts for B61 to B66 and Arabic split by letter, read in the
// browser after the page has had its moment to arrive.

/** Runs in the page. Returns plain data only. */
export function readVisit() {
  const css = (e) => getComputedStyle(e);
  const all = [...document.body.querySelectorAll('*')];
  const boxed = all.filter((e) => e.getClientRects().length);
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3)
    .map((n) => n.data).join(' ').trim();
  const texts = boxed.filter((e) => own(e) && !/SCRIPT|STYLE/.test(e.tagName));
  const faded = (e) => {
    let o = 1;
    for (let n = e; n; n = n.parentElement) o *= Number(css(n).opacity);
    return o;
  };
  const first = (e) => {
    const r = e.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0 && r.width > 2
      && r.right > 0 && r.left < window.innerWidth;
  };
  const pale = texts.filter((e) => first(e) && !e.closest('[aria-hidden=true]')
    && css(e).visibility !== 'hidden' && faded(e) < 0.5)
    .map((e) => own(e).slice(0, 30));
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const actions = boxed.filter((e) => e.matches(
    'a[href]:not([href^="#"]),button,input[type=submit]'));
  const nextAtEnd = actions.some((e) => e.getBoundingClientRect().bottom
    + window.scrollY > end);
  const MAP = new RegExp('google\\.[a-z.]+/maps|maps\\.google|'
    + 'openstreetmap|mapbox', 'i');
  const maps = all.filter((e) => e.tagName === 'IFRAME' && MAP.test(e.src))
    .map((e) => e.src.slice(0, 40));
  const PHONE = /(\+971|00971|\b0)[\s-]?(5\d|[2-9])[\s-]?\d{3}[\s-]?\d{4}\b/;
  const dead = texts.filter((e) => PHONE.test(own(e)) && !e.closest(
    'a[href^="tel:"],a[href*="wa.me"],a[href*="whatsapp"]'))
    .map((e) => own(e).match(PHONE)[0]);
  const pictured = all.filter((e) => e.tagName === 'IMG' && (PHONE.test(e.alt)
    || /AED\s?\d/.test(e.alt))).map((e) => e.alt.slice(0, 30));
  const controls = boxed.filter((e) => e.matches('a,button,option'));
  const LANG = /^(en|ar|english|arabic|عربي|العربية)$/i;
  const flags = controls.filter((e) => {
    const word = e.textContent.replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').trim();
    const speaks = e.hasAttribute('hreflang') || LANG.test(word);
    return /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(e.textContent) && (speaks || !word)
      || speaks && e.querySelector('img[src*=flag i],img[alt*=flag i]');
  }).map((e) => e.textContent.trim() || 'flag picture');
  const letter = (e) => /^[\u0621-\u064A]$/.test(e.textContent.trim())
    && css(e).display.startsWith('inline');
  const split = all.filter((e) => [...e.children].filter(letter).length >= 3)
    .map((e) => e.textContent.trim().slice(0, 30));
  return { pale, nextAtEnd, maps, deadNumbers: dead, pictured, flags,
    letterSplit: split };
}
