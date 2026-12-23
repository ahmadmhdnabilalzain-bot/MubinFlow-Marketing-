// Every word on a built page can be seen: read in the browser on the
// text's own boxes, so it does not matter which rule hid or cut it (a
// far indent, no height, no scale, clear ink, ink of the ground, a plate
// over it, a box too small). What a good page folds, slides or moves for
// the reader to bring back is no fault.

/** In the page: { unseen, cut }, the words of each kind. It takes no
 * argument and uses nothing from outside: the browser runs it. */
export async function readText() {
  const rest = (ms) => new Promise((done) => setTimeout(done, ms));
  const root = document.documentElement;
  // what arrives as the reader scrolls has arrived before it is read
  const step = Math.max(200, innerHeight * 0.7);
  for (let y = 0; y < root.scrollHeight && y < 40000; y += step) {
    scrollTo(0, y);
    await rest(40);
  }
  scrollTo(0, 0);
  for (const a of document.getAnimations()) {
    try { a.finish(); } catch { /* an endless or scroll-driven one */ }
  }
  await rest(200);
  const css = (e) => getComputedStyle(e);
  const up = (e, test) => {
    for (let x = e; x && x !== root; x = x.parentElement) {
      if (test(x)) return x;
    }
    return null;
  };
  const wide = root.scrollWidth;
  const tall = root.scrollHeight;
  const left0 = css(root).direction === 'rtl' ? root.clientWidth - wide : 0;
  const cuts = (v) => v === 'hidden' || v === 'clip';

  // words on an endless band or a scroll-driven run are not at rest
  const running = (e) => up(e, (x) => x.getAnimations().some((a) =>
    a.timeline !== document.timeline
    || a.effect?.getTiming().iterations === Infinity));
  // closed until the reader opens, picks or turns to it
  const closed = (e) => up(e, (x) => x.matches('[inert], [popover], '
    + '[role=tabpanel], [aria-selected=false], [aria-expanded=false]')
    || (x.id && document.querySelector(`[aria-expanded=false][aria-controls~=`
      + `"${CSS.escape(x.id)}"]`))
    || x.previousElementSibling?.getAttribute('aria-expanded') === 'false');
  const spoken = (e) => up(e, (x) => css(x).position === 'absolute'
    && cuts(css(x).overflowX) && x.offsetWidth <= 1 && x.offsetHeight <= 1);
  // meant to be heard, not seen, or shown on focus or on opening
  const meant = (e) => e.closest('[aria-hidden="true"], [hidden], .skip, '
    + 'select, noscript, details:not([open]) > :not(summary), title, desc')
    || spoken(e) || running(e) || closed(e);

  const rgba = (c) => (/rgba?\(([^)]*)\)/.exec(c)?.[1].split(/[ ,/]+/)
    .filter(Boolean).map(Number)) ?? null;
  const clearInk = (c) => /(,\s*0\)|\/\s*0\)|^transparent)$/.test(c)
    && !/^rgb\(/.test(c);
  // a shape with no area shows nothing
  const flat = (path) => {
    const inset = /inset\(([^)]*?)(?: round|\))/.exec(path)?.[1].split(/\s+/);
    if (inset) {
      const [t, r = t, b = t, l = r] = inset.map((v) => (v.endsWith('%')
        ? parseFloat(v) : 0));
      return t + b >= 100 || l + r >= 100;
    }
    const poly = /polygon\(([^)]*)\)/.exec(path)?.[1];
    if (!poly) return /circle\(0|ellipse\(0/.test(path);
    const at = poly.split(',').map((p) => p.trim().split(/\s+/)
      .map(parseFloat));
    return Math.abs(at.reduce((sum, [x, y], i) => {
      const [u, v] = at[(i + 1) % at.length];
      return sum + x * v - u * y;
    }, 0)) < 1;
  };
  const faint = (el) => {
    const s = css(el);
    const inkless = clearInk(s.webkitTextFillColor || s.color)
      && !/text/.test(s.backgroundClip || s.webkitBackgroundClip);
    let shown = 1;
    for (let x = el; x; x = x.parentElement) {
      const c = css(x);
      shown *= Number(c.opacity)
        * Number(/opacity\(([\d.]+)\)/.exec(c.filter)?.[1] ?? 1);
      if (flat(c.clipPath)) return true;
    }
    return shown < 0.1 || parseFloat(s.fontSize) < 1
      || (el.namespaceURI.endsWith('svg') ? clearInk(s.fill) : inkless);
  };

  // the part of a text box left by every box that cuts it
  const brought = (x, s, b, box) => {
    const scrolls = (v) => v === 'auto' || v === 'scroll';
    let { l, t, r, b: end } = box;
    if (scrolls(s.overflowX) && x.scrollWidth > x.clientWidth + 1) {
      // the scroller's own direction says which way it runs
      const from = (s.direction === 'rtl' ? b.right - x.scrollWidth : b.left)
        + scrollX - x.scrollLeft;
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
  // a frame with its own buttons turns its slides for the reader
  const turned = (x) => x.scrollWidth > x.clientWidth + 1
    && Boolean(x.querySelector('button')
      || x.parentElement?.querySelector(':scope > button, :scope > * > '
        + 'button'));
  const left = (el, r) => {
    let box = { l: r.left + scrollX, t: r.top + scrollY,
      r: r.right + scrollX, b: r.bottom + scrollY };
    let free = css(el).position;
    let slides = false;
    for (let x = el; x && x !== root && x !== document.body;
      x = x.parentElement) {
      const s = css(x);
      // a box placed by itself leaves the boxes that do not place it
      if (x !== el && free === 'absolute' && s.position === 'static') {
        continue;
      }
      if (x !== el) free = s.position;
      const b = x.getBoundingClientRect();
      const was = box.r - box.l;
      if (cuts(s.overflowX)) box = { ...box,
        l: Math.max(box.l, b.left + scrollX),
        r: Math.min(box.r, b.right + scrollX) };
      if (cuts(s.overflowY)) box = { ...box,
        t: Math.max(box.t, b.top + scrollY),
        b: Math.min(box.b, b.bottom + scrollY) };
      if (x !== el && box.r - box.l < was && turned(x)) slides = true;
      if (x !== el) box = brought(x, s, b, box);
      if (free === 'fixed') break;
    }
    return { slides, w: Math.max(0, Math.min(box.r, left0 + wide)
      - Math.max(box.l, left0)),
    h: Math.max(0, Math.min(box.b, tall) - Math.max(box.t, 0)) };
  };

  // ink of the very colour it is printed on; a picture behind is not read
  const lost = (el, rect) => {
    const ink = rgba(css(el).color);
    if (!ink || el.namespaceURI.endsWith('svg')) return false;
    const under = document.elementsFromPoint(rect.x + rect.width / 2,
      rect.y + rect.height / 2);
    if (under.some((x) => /^(img|video|canvas|picture|svg)$/i
      .test(x.localName))) return false;
    for (let x = el; x; x = x.parentElement) {
      const s = css(x);
      if (s.backgroundImage !== 'none') return false;
      const ground = rgba(s.backgroundColor);
      if (ground && (ground[3] ?? 1) > 0.9) {
        return ink.slice(0, 3).every((v, i) => Math.abs(v - ground[i]) < 12);
      }
    }
    return ink.slice(0, 3).every((v) => v > 243);
  };
  // a solid plate laid over every part of the words
  const covered = (el, rects) => rects.every((r) => {
    const top = document.elementFromPoint(r.x + r.width / 2,
      r.y + r.height / 2);
    if (!top || top === el && !solid(top, '::after') || el.contains(top)
      && top !== el) return false;
    return solid(top, '::after') || solid(top, '::before')
      || !top.contains(el) && solid(top);
  });
  const solid = (x, part) => {
    const s = getComputedStyle(x, part);
    if (part && (s.content === 'none' || s.position !== 'absolute'
      || parseFloat(s.width) < x.clientWidth * 0.9
      || parseFloat(s.height) < x.clientHeight * 0.9)) return false;
    if (!part && !['absolute', 'relative'].includes(s.position)) return false;
    const c = rgba(s.backgroundColor);
    return Boolean(c) && (c[3] ?? 1) > 0.9 && Number(s.opacity) > 0.9;
  };

  const found = [];
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3
      && n.textContent.trim());
    if (!own.length || /^(script|style|template)$/i.test(el.localName)
      || meant(el)) continue;
    // what is not drawn at this width is judged by the style check
    if (css(el).visibility === 'hidden' || !el.checkVisibility()) continue;
    const boxes = () => own.flatMap((n) => {
      const range = document.createRange();
      range.selectNodeContents(n);
      return [...range.getClientRects()];
    });
    found.push({ el, own, boxes, first: boxes()[0] });
  }
  // what a script moves is somewhere else a moment later
  await rest(250);
  const unseen = [];
  const cut = [];
  for (const { el, own, boxes, first } of found) {
    const now = boxes();
    if (first && now[0] && Math.abs(now[0].x - first.x) > 2) continue;
    const words = own.map((n) => n.textContent.trim()).join(' ')
      .slice(0, 40);
    const shown = now.map((r) => ({ r, ...left(el, r) }));
    const gone = shown.every((x) => x.w < 2 || x.h < 2);
    if (gone && shown.some((x) => x.slides)) continue;
    el.scrollIntoView({ block: 'center', inline: 'nearest',
      behavior: 'instant' });
    const seen = boxes();
    if (faint(el) || gone || (seen[0] && (lost(el, seen[0])
      || covered(el, seen)))) {
      unseen.push(words);
    } else if (!up(el, (x) => css(x).textOverflow === 'ellipsis'
      || css(x).webkitLineClamp !== 'none')) {
      // a line box has room above and below its letters, a tall face more
      const line = parseFloat(css(el).lineHeight) || Infinity;
      if (shown.some((x) => !x.slides && (x.r.width - x.w > 2
        || x.h < Math.min(x.r.height, line) * 0.7))) cut.push(words);
    }
    scrollTo(0, 0);
  }
  return { unseen, cut };
}

/** The faults of one width. */
export const textFaults = ({ unseen, cut }, at) => [
  ...unseen.map((t) => `${at}: text "${t}" cannot be seen`),
  ...cut.map((t) => `${at}: text "${t}" is cut off`)];
