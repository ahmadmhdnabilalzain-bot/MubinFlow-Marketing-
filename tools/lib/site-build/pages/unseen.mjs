// Every word on a built page can be seen: read in the browser on the
// text's own boxes, so it does not matter which rule hid or cut it (a
// far indent, no height, no scale, clear ink, a box too small).

/** In the page: { unseen, cut }, the words of each kind. It takes no
 * argument and uses nothing from outside: the browser runs it. */
export function readText() {
  for (const a of document.getAnimations()) {
    try { a.finish(); } catch { /* an endless or scroll-driven one */ }
  }
  const root = document.documentElement;
  const wide = root.scrollWidth;
  const tall = root.scrollHeight;
  const rtl = getComputedStyle(root).direction === 'rtl';
  const left0 = rtl ? root.clientWidth - wide : 0;
  const cuts = (v) => v === 'hidden' || v === 'clip';
  // words on an endless band, or in a run that the reader's own scroll
  // moves, are not at rest: they arrive by design
  const running = (e) => e && (e.getAnimations().some((a) =>
    a.timeline !== document.timeline
    || a.effect?.getTiming().iterations === Infinity)
    || running(e.parentElement));
  // meant to be heard, not seen, or shown on focus or on opening
  const meant = (e) => e.closest('[aria-hidden="true"], [hidden], .skip, '
    + 'select, noscript, details:not([open]) > :not(summary), title, desc')
    || spoken(e) || running(e);
  const spoken = (e) => {
    for (let x = e; x && x !== document.body; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (s.position === 'absolute' && cuts(s.overflowX)
        && x.offsetWidth <= 1 && x.offsetHeight <= 1) return true;
    }
    return false;
  };
  const clear = (c) => /(,\s*0\)|\/\s*0\)|^transparent)$/.test(c)
    && !/^rgb\(/.test(c);
  const faint = (el) => {
    const s = getComputedStyle(el);
    const inkless = clear(s.webkitTextFillColor || s.color)
      && !/text/.test(s.backgroundClip || s.webkitBackgroundClip);
    const svg = el.namespaceURI.endsWith('svg');
    let shown = 1;
    for (let x = el; x; x = x.parentElement) {
      shown *= Number(getComputedStyle(x).opacity);
    }
    return shown < 0.1 || parseFloat(s.fontSize) < 1
      || (svg ? clear(s.fill) : inkless);
  };
  // what a swipe or a scroll can bring into a box counts as in it
  const brought = (x, s, b, box) => {
    const scrolls = (v) => v === 'auto' || v === 'scroll';
    let { l, t, r, b: end } = box;
    if (scrolls(s.overflowX) && x.scrollWidth > x.clientWidth + 1) {
      const from = (rtl ? b.right - x.scrollWidth : b.left) + scrollX
        - x.scrollLeft;
      const w = Math.min(Math.min(r, from + x.scrollWidth)
        - Math.max(l, from), x.clientWidth);
      l = b.left + scrollX;
      r = l + Math.max(0, w);
    }
    if (scrolls(s.overflowY) && x.scrollHeight > x.clientHeight + 1) {
      const h = Math.min(end - t, x.clientHeight);
      t = b.top + scrollY;
      end = t + h;
    }
    return { l, t, r, b: end };
  };
  // the part of a text box left by every box that cuts it
  const left = (el, r) => {
    let box = { l: r.left + scrollX, t: r.top + scrollY,
      r: r.right + scrollX, b: r.bottom + scrollY };
    let free = getComputedStyle(el).position;
    for (let x = el; x && x !== root && x !== document.body;
      x = x.parentElement) {
      const s = getComputedStyle(x);
      // a box placed by itself leaves the boxes that do not place it
      if (x !== el && free === 'absolute' && s.position === 'static') {
        continue;
      }
      if (x !== el) free = s.position;
      const b = x.getBoundingClientRect();
      if (/(inset\((50|100)%|circle\(0)/.test(s.clipPath)) box.r = box.l;
      if (cuts(s.overflowX)) box = { ...box,
        l: Math.max(box.l, b.left + scrollX),
        r: Math.min(box.r, b.right + scrollX) };
      if (cuts(s.overflowY)) box = { ...box,
        t: Math.max(box.t, b.top + scrollY),
        b: Math.min(box.b, b.bottom + scrollY) };
      if (x !== el) box = brought(x, s, b, box);
      if (free === 'fixed') break;
    }
    return { w: Math.max(0, Math.min(box.r, left0 + wide)
      - Math.max(box.l, left0)),
    h: Math.max(0, Math.min(box.b, tall) - Math.max(box.t, 0)) };
  };
  const unseen = [];
  const cut = [];
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3
      && n.textContent.trim());
    if (!own.length || /^(script|style|template)$/i.test(el.localName)
      || meant(el)) continue;
    const s = getComputedStyle(el);
    // what is not drawn at this width is judged by the style check
    if (s.visibility === 'hidden' || !el.checkVisibility()) continue;
    const boxes = own.flatMap((n) => {
      const range = document.createRange();
      range.selectNodeContents(n);
      return [...range.getClientRects()];
    });
    const words = own.map((n) => n.textContent.trim()).join(' ')
      .slice(0, 40);
    const shown = boxes.map((r) => ({ r, ...left(el, r) }));
    if (faint(el) || shown.every((x) => x.w < 2 || x.h < 2)) {
      unseen.push(words);
    // a line box has room above and below its letters
    } else if (shown.some((x) => x.r.width - x.w > 2
      || x.r.height - x.h > x.r.height * 0.3)) cut.push(words);
  }
  return { unseen, cut };
}

/** The faults of one width. */
export const textFaults = ({ unseen, cut }, at) => [
  ...unseen.map((t) => `${at}: text "${t}" cannot be seen`),
  ...cut.map((t) => `${at}: text "${t}" is cut off`)];
