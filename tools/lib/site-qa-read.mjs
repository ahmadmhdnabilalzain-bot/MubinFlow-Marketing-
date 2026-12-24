// In-page readers for the site QA gate's text, motion, picture and
// loader checks (W-WEB-FIX-SITE). Playwright sends each function to the
// page whole, so a function may use nothing outside itself.

/** Every visible text element with its colours. `bg` is the solid
 * colour behind it, or null when a picture, a gradient or a drawing
 * lies behind it (then nothing is judged). Metadata is small text:
 * under 15 px, or a small, figcaption or time, or a class that says so. */
export function readText() {
  const parse = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return [0, 0, 0, 0];
    const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const over = (f, b) => [0, 1, 2].map((k) => f[k] * f[3] + b[k]
    * (1 - f[3])).concat(1);
  const root = [255, 255, 255, 1];
  const bgOf = (el) => {
    const chain = [];
    for (let e = el; e; e = e.parentElement) chain.push(e);
    let base = null;
    let i = 0;
    for (; i < chain.length; i += 1) {
      const s = getComputedStyle(chain[i]);
      if (s.backgroundImage !== 'none') return null;
      if (chain[i].matches?.('[data-mf-block]') && chain[i]
        .querySelector('canvas, video') && parse(s.backgroundColor)[3] < 1
        && !base) return null;
      const c = parse(s.backgroundColor);
      if (c[3] > 0) { base = base ? over(base, c) : c; if (c[3] === 1) break; }
    }
    return base ? (base[3] < 1 ? over(base, root) : base) : root;
  };
  const path = (el) => {
    const out = [];
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const k = [...e.parentElement.children].indexOf(e) + 1;
      out.unshift(`${e.tagName.toLowerCase()}:nth-child(${k})`);
    }
    return `html > ${out.join(' > ')}`;
  };
  const META = new RegExp('(^|[-_ ])(meta|note|caption|eyebrow|legal|fine|'
    + 'small|date|tag|kicker)([-_ ]|$)', 'i');
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!el.checkVisibility({ visibilityProperty: true,
      opacityProperty: true })) continue;
    const own = [...el.childNodes].some((n) => n.nodeType === 3
      && n.textContent.trim().length > 1);
    if (!own || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const s = getComputedStyle(el);
    let op = 1;
    for (let e = el; e; e = e.parentElement) op *= Number(
      getComputedStyle(e).opacity);
    const fg = parse(s.color);
    fg[3] *= op;
    const bg = bgOf(el);
    const size = parseFloat(s.fontSize);
    const meta = size < 15 || /^(SMALL|FIGCAPTION|TIME)$/.test(el.tagName)
      || META.test(`${el.className} ${el.id}`);
    out.push({ sel: path(el), what: `<${el.tagName.toLowerCase()}> "${
      el.innerText.trim().slice(0, 24)}"`, size, bold: Number(s.fontWeight)
      >= 700, meta, fg, bg });
  }
  const b = getComputedStyle(document.body);
  const hb = bgOf(document.body) ?? root;
  const bodyFg = parse(b.color);
  return { items: out, text: bodyFg, bg: hb };
}

/** How far each visible line of words and each rule stands from the
 * nearer side of the window, and the margin of the page's own grid (its
 * `.wrap` blocks; 0 without one). What is off the screen is not seen. */
export function readEdges() {
  const out = [];
  const W = document.documentElement.clientWidth;
  for (const el of document.body.querySelectorAll('*')) {
    const words = el.tagName === 'HR' || [...el.childNodes].some((n) =>
      n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!words || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)
      || !el.checkVisibility({ visibilityProperty: true,
        opacityProperty: true })) continue;
    // a one-pixel box is words for a screen reader: nobody sees them
    const own = el.getBoundingClientRect();
    if (el.tagName !== 'HR' && (own.width <= 1 || own.height <= 1)) continue;
    // the words' own box, not the block's: centred words stand clear
    const box = document.createRange();
    box.selectNodeContents(el);
    const r = el.tagName === 'HR' ? el.getBoundingClientRect()
      : box.getBoundingClientRect();
    if (!r.width || r.bottom + scrollY <= 0 || r.right <= 0
      || r.left >= W) continue;
    out.push({ what: `<${el.tagName.toLowerCase()}> "${
      el.textContent.trim().slice(0, 24)}"`,
    gap: Math.round(Math.min(r.left, W - r.right)) });
  }
  const sides = [...document.querySelectorAll('.wrap')]
    .map((w) => w.getBoundingClientRect()).filter((r) => r.width > 0)
    .map((r) => Math.min(r.left, W - r.right)).filter((g) => g > 0);
  return { grid: sides.length ? Math.round(Math.max(...sides)) : 0, out };
}

/** A full-screen cover at load: the loader or loading screen. */
export function readLoader() {
  const out = [];
  const W = innerWidth, H = innerHeight;
  const WORDS = /(preload|loader|loading|splash|intro-cover|curtain)/i;
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility()) continue;
    const s = getComputedStyle(el);
    const named = WORDS.test(`${el.className} ${el.id}`)
      || el.getAttribute('data-mf-block') === 'loader-intro';
    const r = el.getBoundingClientRect();
    const cover = /^(fixed|absolute)$/.test(s.position)
      && r.width * r.height >= 0.8 * W * H && Number(s.zIndex || 0) >= 100
      && s.backgroundColor !== 'rgba(0, 0, 0, 0)';
    if (named && r.width * r.height > 0.25 * W * H || cover
      && !el.hasAttribute('data-mf-pause')) out.push(el.tagName.toLowerCase()
      + (el.id ? `#${el.id}` : '') + (el.className && typeof el.className
      === 'string' ? `.${el.className.split(' ')[0]}` : ''));
  }
  return out;
}

/** The pictures: where they are, how they load, and what carries them. */
export function readPictures() {
  // the fold is the first screen: measured from the top, not where the
  // keyboard checks left the page (a pinned picture moves with it)
  scrollTo({ top: 0, behavior: 'instant' });
  const H = innerHeight;
  return [...document.images].filter((i) => i.checkVisibility?.()
    || i.loading === 'lazy').map((i) => {
    const r = i.getBoundingClientRect();
    return { src: i.getAttribute('src') ?? '', top: r.top + scrollY,
      lazy: i.loading === 'lazy', prio: i.getAttribute('fetchpriority'),
      picture: i.parentElement?.tagName === 'PICTURE',
      srcset: !!(i.srcset || i.parentElement?.querySelector('source[srcset]')),
      sizes: !!(i.getAttribute('sizes') || i.parentElement
        ?.querySelector('source[sizes]')),
      fold: H, area: r.width * r.height,
      mount: !!i.closest('[data-mf-block]'),
      opening: !!i.closest('.hero, .ab-open, .pp-hero') };
  });
}

/** What the build repairs in CSS (W-WEB-FIX-SITE): the controls under
 * 44 px or within 8 px of a neighbour, and the text below its contrast.
 * Each is a selector built from the element's place in the page, so the
 * repair needs no change to the model's markup. `want`: { ratio, large,
 * share: { dark, light } } the gate's own numbers. */
export function readFixes(want) {
  const path = (el) => {
    const out = [];
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      out.unshift(`${e.tagName.toLowerCase()}:nth-child(${[...e.parentElement
        .children].indexOf(e) + 1})`);
    }
    return `html > ${out.join(' > ')}`;
  };
  const sel = 'a[href],button,input:not([type=hidden]),select,textarea,summary';
  const els = [...document.querySelectorAll(sel)].filter((e) => e
    .checkVisibility({ visibilityProperty: true })
    && !e.closest('[data-mf-pause]'));
  const box = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width,
      h: r.height };
  };
  const inline = (e) => e.tagName === 'A' && getComputedStyle(e).display
    === 'inline' && [...(e.parentElement?.childNodes ?? [])].some((n) =>
    n.nodeType === 3 && n.textContent.trim());
  const small = [], close = [];
  const bx = els.map(box);
  els.forEach((e, i) => {
    if (bx[i].w === 0 || bx[i].h === 0 || inline(e)) return;
    const s = getComputedStyle(e);
    if (bx[i].w < 44 || bx[i].h < 44) small.push({ sel: path(e),
      display: s.display, w: bx[i].w, h: bx[i].h });
  });
  for (let a = 0; a < els.length; a += 1) {
    for (let c = a + 1; c < els.length; c += 1) {
      if (els[a].contains(els[c]) || els[c].contains(els[a])
        || inline(els[a]) || inline(els[c])) continue;
      const p = bx[a], q = bx[c];
      const gx = Math.max(p.x - (q.x + q.w), q.x - (p.x + p.w));
      const gy = Math.max(p.y - (q.y + q.h), q.y - (p.y + p.h));
      // boxes that overlap are covering, not neighbours
      if (gx < 0 && gy < 0) continue;
      const dx = Math.max(gx, 0), dy = Math.max(gy, 0);
      if (Math.hypot(dx, dy) >= 8) continue;
      const lab = (e) => [...(e.labels ?? [])];
      if (lab(els[a]).some((l) => l.contains(els[c]))
        || lab(els[c]).some((l) => l.contains(els[a]))) continue;
      const ms = getComputedStyle(els[a]);
      close.push({ a: path(els[a]), b: path(els[c]),
        axis: gy < 0 ? 'x' : 'y', d: Math.hypot(dx, dy),
        end: parseFloat(gy < 0 ? ms.marginInlineEnd
          : ms.marginBlockEnd) || 0 });
    }
  }
  return { small, close };
}
