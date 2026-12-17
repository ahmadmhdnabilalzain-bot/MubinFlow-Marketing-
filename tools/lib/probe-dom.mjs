// In-page readers for tools/visual-probe.mjs (LEDGER 4nu): plain facts
// about one page, read from the page as it renders. Each function runs
// in the browser, so it uses only the page's own globals.

/** Icons, images, forms, language, repeated blocks and texture. */
export function readFacts() {
  const q = (s) => [...document.querySelectorAll(s)];
  const cs = (e) => (e instanceof Element ? getComputedStyle(e)
    : { boxShadow: 'none', backdropFilter: '', backgroundImage: '',
      transition: '', transitionDuration: '0s', fontFamily: '' });
  const small = q('img').filter((i) => i.width && i.width <= 64);
  const iconFont = q('i,span').filter((e) => /icon|fa-|material/i
    .test(e.className + cs(e).fontFamily)).length;
  const all = q('body *').slice(0, 2500);
  const count = (f) => all.filter(f).length;
  const sig = (e) => e.tagName + '.' + (e.className || '').toString();
  let rep = 0;
  for (const p of all) {
    const k = {};
    for (const c of p.children) k[sig(c)] = (k[sig(c)] || 0) + 1;
    const top = Math.max(0, ...Object.values(k));
    if (p.children.length >= 3 && top > rep) rep = top;
  }
  const forms = q('form').map((f) => [...f.querySelectorAll(
    'input,select,textarea')].filter((i) => i.type !== 'hidden')
    .map((i) => (i.getAttribute('aria-label') || i.placeholder
      || i.name || i.type || 'field').slice(0, 30))).filter((f) => f.length);
  const alt = q('link[rel=alternate][hreflang]').map((l) => l.hreflang);
  return {
    svg: q('svg').length, smallImages: small.length, iconFont,
    images: q('img').length, videos: q('video').length,
    canvas: q('canvas').length, forms,
    lang: document.documentElement.lang || '',
    dir: document.documentElement.dir
      || cs(document.body || document.documentElement).direction,
    hreflang: alt, repeatedBlock: rep,
    shadows: count((e) => cs(e).boxShadow !== 'none'),
    blurs: count((e) => /blur/.test(cs(e).backdropFilter || '')),
    gradients: count((e) => /gradient/.test(cs(e).backgroundImage)),
    grain: q('[class*=grain],[class*=noise],[class*=texture]').length,
    transitions: count((e) => /^(a|button)$/i.test(e.tagName)
      && !/^all 0s/.test(cs(e).transition) && cs(e).transitionDuration
      !== '0s'),
    nav: q('header a, nav a').map((a) => a.textContent.trim())
      .filter((t) => t && t.length < 30).slice(0, 14),
    dropdowns: q('[aria-haspopup],[aria-expanded]').length,
  };
}

/** The first plain call-to-action link or button, as a box, or null. */
export function findCta() {
  const els = [...document.querySelectorAll('a,button')];
  const pick = els.find((e) => {
    const r = e.getBoundingClientRect();
    const t = (e.textContent || '').trim();
    return r.width > 80 && r.height > 28 && r.top > 0 && r.top < 800
      && t.length > 2 && t.length < 28 && getComputedStyle(e)
        .backgroundColor !== 'rgba(0, 0, 0, 0)';
  });
  if (!pick) return null;
  const r = pick.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height,
    text: pick.textContent.trim() };
}

/** Style values that a hover can change, of the element at a point. */
export function styleAt([x, y]) {
  const e = document.elementFromPoint(x, y);
  if (!e) return null;
  const s = getComputedStyle(e);
  return { bg: s.backgroundColor, color: s.color, shadow: s.boxShadow,
    transform: s.transform, border: s.borderColor, opacity: s.opacity };
}

/** Clicks the first menu button on a phone; true if one was found. */
export function openMenuButton() {
  const sel = 'button,[role=button],a';
  const b = [...document.querySelectorAll(sel)].find((e) => {
    const t = ((e.getAttribute('aria-label') || '') + ' ' + e.className
      + ' ' + (e.textContent || '')).toLowerCase();
    const r = e.getBoundingClientRect();
    return /menu|burger|nav-toggle|navigation/.test(t) && r.width > 0
      && r.top < 140 && r.height < 120;
  });
  if (b) b.click();
  return !!b;
}
