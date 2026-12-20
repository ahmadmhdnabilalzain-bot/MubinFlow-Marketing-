// The script that runs inside the page. It returns plain data only;
// every judgement is made outside, in checks.mjs, so it can be tested
// without a browser. Passed to page.evaluate as a function.

export function collectInPage() {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden'
      && c.display !== 'none' && c.opacity !== '0';
  };
  const sel = (el) => el.tagName.toLowerCase()
    + (el.id ? `#${el.id}` : '')
    + (typeof el.className === 'string' && el.className.trim()
      ? '.' + el.className.trim().split(/\s+/)[0] : '');
  const bgOf = (el) => {
    const stack = [];
    for (let n = el; n; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.backgroundImage !== 'none') return null;
      stack.push(c.backgroundColor);
      if (/^rgb\(/.test(c.backgroundColor)) break;
    }
    return stack.reverse();
  };
  const out = { texts: [], controls: [], images: [], fields: [] };
  const vw = window.innerWidth;
  const root = document.documentElement;
  out.page = { vw, scrollW: root.scrollWidth, lang: root.lang,
    dir: root.dir || getComputedStyle(root).direction,
    h1s: document.querySelectorAll('h1').length,
    main: document.querySelectorAll('main,[role=main]').length,
    title: document.title };
  out.overflow = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    if ((r.right > vw + 1 || r.left < -1) && c.position !== 'fixed'
      && !el.closest('[class*=overflow-x],[data-scroll]')) {
      out.overflow.push({ sel: sel(el), left: Math.round(r.left),
        right: Math.round(r.right) });
    }
    const own = [...el.childNodes].some((n) =>
      n.nodeType === 3 && n.textContent.trim());
    if (own) out.texts.push({ sel: sel(el),
      text: el.textContent.trim().slice(0, 40),
      px: parseFloat(c.fontSize), weight: +c.fontWeight || 400,
      colour: c.color, bg: bgOf(el), family: c.fontFamily,
      align: c.textAlign, arabic: /[\u0600-\u06ff]/.test(el.textContent),
      lineHeight: parseFloat(c.lineHeight) || 0 });
    const role = el.getAttribute('role');
    const isCtl = el.matches('a[href],button,input:not([type=hidden]),'
      + 'select,textarea,summary') || role === 'button' || role === 'tab';
    if (isCtl) {
      const name = (el.getAttribute('aria-label') || el.textContent
        || el.getAttribute('title') || el.getAttribute('alt') || '').trim();
      const inline = c.display === 'inline' && el.tagName === 'A';
      out.controls.push({ sel: sel(el), w: Math.round(r.width),
        h: Math.round(r.height), inline, named: name.length > 0
          || (el.labels && el.labels.length > 0) });
    }
    if (el.tagName === 'IMG') out.images.push({ sel: sel(el),
      alt: el.getAttribute('alt') });
    if (el.matches('input:not([type=hidden]):not([type=submit]),select,'
      + 'textarea')) out.fields.push({ sel: sel(el),
      labelled: !!(el.labels && el.labels.length)
        || el.hasAttribute('aria-label')
        || el.hasAttribute('aria-labelledby') });
  }
  const h1 = document.querySelector('h1');
  if (h1) { const r = h1.getBoundingClientRect();
    out.h1 = { left: r.left, right: r.right, width: r.width,
      align: getComputedStyle(h1).textAlign }; }
  out.fonts = [...document.fonts].map((f) => ({ family: f.family,
    weight: f.weight, status: f.status }));
  out.headings = [...document.querySelectorAll('h1,h2,h3,h4')].filter(vis)
    .map((h) => +h.tagName[1]);
  return out;
}
