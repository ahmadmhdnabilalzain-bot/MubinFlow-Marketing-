// Functions that run inside the page via page.evaluate. Each one is
// self-contained: it may use only its arguments and browser globals.

// Font sizes of visible text, weighted by characters, plus the h1.
export function collectText() {
  const sizes = new Map();
  const walker = document.createTreeWalker(document.body, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue.trim();
    const el = n.parentElement;
    if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) {
      continue;
    }
    const r = el.getBoundingClientRect();
    const seen = el.checkVisibility({ checkOpacity: true });
    if (r.width < 1 || r.height < 1 || !seen) continue;
    const s = Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
    sizes.set(s, (sizes.get(s) || 0) + t.length);
  }
  const h1s = [...document.querySelectorAll('h1')]
    .filter((h) => h.checkVisibility({ checkOpacity: true })
      && h.getBoundingClientRect().width)
    .map((h) => parseFloat(getComputedStyle(h).fontSize));
  return {
    entries: [...sizes].map(([size, chars]) => ({ size, chars })),
    h1: h1s.length ? Math.max(...h1s) : null,
    text: document.body.innerText,
    dir: document.documentElement.dir || getComputedStyle(document.body)
      .direction,
  };
}

// Controls whose centre is in view: is the topmost element theirs?
export function coverCheck() {
  const sel = 'a[href], button, [role=button], [role=tab]';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const seen = el.checkVisibility({ checkOpacity: true });
    if (r.width < 2 || r.height < 2 || !seen || el.closest('[aria-hidden]')) {
      continue;
    }
    if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) continue;
    if (!el.dataset.bcK) el.dataset.bcK = String(Math.random());
    const hit = document.elementFromPoint(cx, cy);
    const link = hit && hit.closest('a[href], button');
    const same = link && el.href && link.href === el.href;
    const ok = !hit || el.contains(hit) || hit.contains(el) || same;
    const by = hit ? `${hit.tagName.toLowerCase()}.${hit.className}` : '';
    out.push({
      k: el.dataset.bcK, ok, by: String(by).slice(0, 60),
      label: (el.innerText || el.ariaLabel || el.tagName).trim().slice(0, 40),
    });
  }
  return out;
}

// Pick a spread of interactive elements (two per class group).
export function markTargets(cap) {
  const sel = 'a[href], button:not([disabled]), [role=tab],'
    + ' [tabindex]:not([tabindex="-1"])';
  const seen = {};
  const picked = [];
  let total = 0;
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.right < 0 || r.left < 0) continue;
    if (!el.checkVisibility({ checkOpacity: true })) continue;
    total += 1;
    const g = `${el.tagName}|${el.className}|${el.getAttribute('role')}`;
    seen[g] = (seen[g] || 0) + 1;
    if (seen[g] > 2 || picked.length >= cap) continue;
    el.dataset.bcS = String(picked.length);
    const label = (el.innerText || el.ariaLabel || el.tagName).trim();
    picked.push({ id: picked.length, label: label.slice(0, 40), group: g });
  }
  return { picked, total };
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
