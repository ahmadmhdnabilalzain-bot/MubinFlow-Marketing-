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

/** The style of the focused element, to tell a focus state from none. */
export function focusStyle() {
  const e = document.activeElement;
  if (!e || e === document.body) return null;
  const s = getComputedStyle(e);
  const ring = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  return { ring, shadow: s.boxShadow !== 'none', bg: s.backgroundColor,
    color: s.color, tag: e.tagName };
}

/** What the phone shows at the width the page is open at (LEDGER 4nt):
 * sideways overflow, tap targets under 44 px, the smallest and the body
 * type, and whether the first screen holds a headline and an action. */
export function readPhone() {
  const vw = innerWidth;
  const vh = innerHeight;
  const q = (s) => [...document.querySelectorAll(s)];
  const shown = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'
      && s.display !== 'none' && s.opacity !== '0';
  };
  const targets = q('button,[role=button],input:not([type=hidden]),select,'
    + 'textarea,summary,header a,nav a,footer a,a[class*=btn],'
    + 'a[class*=button]').filter(shown);
  const small = targets.filter((e) => {
    const r = e.getBoundingClientRect();
    return Math.min(r.width, r.height) < 44;
  });
  const sizes = q('body *').filter((e) => shown(e) && [...e.childNodes]
    .some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
    .map((e) => parseFloat(getComputedStyle(e).fontSize));
  const para = q('p').filter(shown).map((e) => parseFloat(
    getComputedStyle(e).fontSize)).sort((a, b) => a - b);
  const top = (e) => e.getBoundingClientRect().top;
  const head = q('h1,h2,[role=heading]').find((e) => shown(e)
    && top(e) < vh && (e.textContent || '').trim().length > 2);
  const act = q('a,button').find((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    const t = (e.textContent || '').trim();
    return shown(e) && r.top > 0 && r.top < vh && r.width > 80
      && r.height > 28 && t.length > 2 && t.length < 40
      && (s.backgroundColor !== 'rgba(0, 0, 0, 0)'
        || parseFloat(s.borderTopWidth) > 0);
  });
  return { width: vw,
    overflow: document.documentElement.scrollWidth > vw + 1,
    targets: targets.length, smallTargets: small.length,
    minFontPx: sizes.length ? Math.min(...sizes) : 0,
    bodyFontPx: para.length ? para[Math.floor(para.length / 2)]
      : parseFloat(getComputedStyle(document.body).fontSize),
    headline: !!head, action: !!act };
}
