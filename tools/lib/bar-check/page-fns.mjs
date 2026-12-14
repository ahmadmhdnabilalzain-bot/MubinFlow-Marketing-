// Functions that run inside the page via page.evaluate. Each one is
// self-contained: it may use only its arguments and browser globals.

// Font sizes of visible text, weighted by characters, plus the display
// size: the text with the largest font size times area in view.
export function collectText() {
  const sizes = new Map();
  let display = null;
  let best = 0;
  const o = { checkOpacity: true, checkVisibilityCSS: true };
  const walker = document.createTreeWalker(document.body, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue.trim();
    const el = n.parentElement;
    if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) {
      continue;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || !el.checkVisibility(o)) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    const s = Math.round(px * 10) / 10;
    sizes.set(s, (sizes.get(s) || 0) + t.length);
    const rg = document.createRange();
    rg.selectNodeContents(n);
    const b = rg.getBoundingClientRect();
    const w = Math.min(b.right, innerWidth) - Math.max(b.left, 0);
    const h = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0);
    if (w > 0 && h > 0 && px * w * h > best) {
      best = px * w * h;
      display = px;
    }
  }
  return {
    entries: [...sizes].map(([size, chars]) => ({ size, chars })),
    display,
    text: document.body.innerText,
    dir: document.documentElement.dir || getComputedStyle(document.body)
      .direction,
  };
}

// Computed styles of a marked element and its first descendants.
export function styleSnapshot(id) {
  const el = document.querySelector(`[data-bc-s="${id}"]`);
  if (!el) return null;
  const props = ['color', 'backgroundColor', 'outline', 'boxShadow',
    'transform', 'borderTopColor', 'textDecorationLine', 'opacity',
    'filter'];
  const nodes = [el, ...[...el.querySelectorAll('*')].slice(0, 8)];
  return nodes.map((n) => {
    const cs = getComputedStyle(n);
    return props.map((p) => cs[p]);
  });
}

export function focusVisible(id) {
  const el = document.querySelector(`[data-bc-s="${id}"]`);
  return Boolean(el && el.matches(':focus-visible'));
}

// One element per distinct font stack, chosen by most Arabic text.
export function collectArabic(arabicSrc) {
  const re = new RegExp(arabicSrc);
  const groups = new Map();
  const walker = document.createTreeWalker(document.body, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    const shown = el && el.checkVisibility({ checkOpacity: true });
    if (!shown || !re.test(n.nodeValue)) continue;
    const stack = getComputedStyle(el).fontFamily;
    const g = groups.get(stack) || { stack, count: 0, el: null, best: 0 };
    g.count += n.nodeValue.length;
    if (n.nodeValue.length > g.best) {
      g.best = n.nodeValue.length;
      g.el = el;
    }
    groups.set(stack, g);
  }
  return [...groups.values()].map((g, i) => {
    g.el.dataset.bcAr = String(i);
    return { id: i, stack: g.stack, count: g.count,
      sample: g.el.innerText.slice(0, 40) };
  });
}

// Helpers below are injected with latinRuns (see inPage in run.mjs).
export function textBox(n, a, b) {
  const r = document.createRange();
  r.setStart(n, a);
  r.setEnd(n, b);
  const x = r.getBoundingClientRect();
  return { left: x.left, right: x.right, top: x.top, bottom: x.bottom };
}

export function nearChar(t, i, step) {
  let j = i;
  while (t[j] !== undefined && /\s/.test(t[j])) j += step;
  return t[j] === undefined ? -1 : j;
}

export function runRecord(n, m) {
  const t = n.nodeValue;
  const a = m.index;
  const b = a + m[0].length;
  const p = nearChar(t, a - 1, -1);
  const q = nearChar(t, b, 1);
  const f = textBox(n, a, a + 1);
  const l = textBox(n, b - 1, b);
  return {
    text: m[0],
    run: { left: Math.min(f.left, l.left), right: Math.max(f.right, l.right),
      top: f.top, bottom: f.bottom },
    prev: p < 0 ? null : textBox(n, p, p + 1),
    next: q < 0 ? null : textBox(n, q, q + 1),
  };
}

export function rtlTextNodes(arabicSrc) {
  const re = new RegExp(arabicSrc);
  const out = [];
  const walker = document.createTreeWalker(document.body, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    const o = { checkOpacity: true, checkVisibilityCSS: true };
    if (!el || !re.test(n.nodeValue) || !el.checkVisibility(o)) continue;
    // A bdi or dir wrapper puts the run in its own text node, which
    // has no Arabic, so it is never listed here.
    if (getComputedStyle(el).direction === 'rtl') out.push(n);
  }
  return out;
}

// Latin runs inside right-to-left text with their neighbour boxes.
export function latinRuns(arg) {
  const out = [];
  for (const n of rtlTextNodes(arg.arabic)) {
    for (const m of n.nodeValue.matchAll(new RegExp(arg.run, 'g'))) {
      if (out.length < 200) out.push(runRecord(n, m));
    }
  }
  return out;
}

export const RUN_HELPERS = [textBox, nearChar, runRecord, rtlTextNodes];

// Best effort: switch the page to Arabic by a visible control.
export function clickArabic() {
  const cands = [...document.querySelectorAll(
    'a[hreflang=ar], [lang=ar] a, a, button')];
  const hit = cands.find((e) => /^\s*(العربية|عربي|AR)\s*$/.test(e.innerText)
    || e.getAttribute('hreflang') === 'ar');
  if (!hit) return false;
  hit.click();
  return true;
}
