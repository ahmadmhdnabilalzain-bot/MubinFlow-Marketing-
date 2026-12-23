// In-page readers for the site QA gate (tools/lib/site-qa.mjs). Playwright
// sends each function to the page whole, so a function may use nothing
// outside itself: no imports and no shared helpers.

/** What a visitor can act on. A link without an href is not a link. */
export const CONTROLS = 'a[href],button,input:not([type=hidden]),select,'
  + 'textarea,summary';

/** Every visible control: its size and whether something covers its
 * centre. Each gets data-qa-i, the key of readTraits. A box or radio
 * counts with its label (the label is what a thumb presses). `gap` is
 * the least space to a neighbour that is not inside it or around it. */
export function readControls(sel) {
  const out = [];
  const els = [];
  const boxes = [];
  const w = window.innerWidth;
  const h = window.innerHeight;
  const tag = (el) => `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}`
    : ''}> "${(el.innerText || el.value || el.getAttribute('aria-label')
    || '').trim().slice(0, 30)}"`;
  for (const el of document.querySelectorAll(sel)) {
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    let r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= 0 || r.left >= w)
      continue;
    el.scrollIntoView({ block: 'center', inline: 'nearest',
      behavior: 'instant' });
    r = el.getBoundingClientRect();
    const top = document.elementFromPoint(
      Math.min(Math.max(r.left + r.width / 2, 0), w - 1),
      Math.min(Math.max(r.top + r.height / 2, 0), h - 1));
    // parked off screen (a skip link): nothing to cover, Tab shows it
    const off = r.bottom <= 0 || r.top >= h;
    const ok = off || (top && (top === el || el.contains(top)
      || [...(el.labels ?? [])].some((l) => l.contains(top))));
    el.dataset.qaI = String(out.length);
    let b = r;
    if (/^(checkbox|radio)$/.test(el.type)) {
      for (const l of el.labels ?? []) {
        const q = l.getBoundingClientRect();
        b = { left: Math.min(b.left, q.left), top: Math.min(b.top, q.top),
          right: Math.max(b.right, q.right),
          bottom: Math.max(b.bottom, q.bottom) };
      }
      b.width = b.right - b.left; b.height = b.bottom - b.top;
    }
    els.push(el);
    boxes.push({ x: b.left + scrollX, y: b.top + scrollY, w: b.width,
      h: b.height });
    out.push({ i: out.length, what: tag(el), w: Math.round(b.width),
      h: Math.round(b.height), covered: !ok, gap: 9999,
      coveredBy: top ? tag(top).replace(/ ".*$/, '') : 'nothing' });
  }
  for (let a = 0; a < els.length; a += 1) {
    for (let c = a + 1; c < els.length; c += 1) {
      if (els[a].contains(els[c]) || els[c].contains(els[a])) continue;
      const p = boxes[a], q = boxes[c];
      const gx = Math.max(p.x - (q.x + q.w), q.x - (p.x + p.w));
      const gy = Math.max(p.y - (q.y + q.h), q.y - (p.y + p.h));
      // boxes that overlap are covering, not neighbours
      if (gx < 0 && gy < 0) continue;
      const d = Math.round(Math.hypot(Math.max(gx, 0), Math.max(gy, 0)));
      const lab = (e) => [...(e.labels ?? [])];
      if (lab(els[a]).some((l) => l.contains(els[c]))
        || lab(els[c]).some((l) => l.contains(els[a]))) continue;
      out[a].gap = Math.min(out[a].gap, d);
      out[c].gap = Math.min(out[c].gap, d);
    }
  }
  return out;
}

/** The link and Tab traits of each control read, by data-qa-i. */
export function readTraits() {
  const stops = (el) => {
    const g = el.type === 'radio' && el.name ? [...document.querySelectorAll(
      'input[type=radio]')].filter((x) => x.name === el.name) : [];
    return !g.length || el.checked
      || (!g.some((x) => x.checked) && g[0] === el);
  };
  return [...document.querySelectorAll('[data-qa-i]')].map((el) => {
    const link = el.tagName === 'A';
    const href = link ? el.getAttribute('href') : null;
    const own = el.parentElement ? [...el.parentElement.childNodes]
      .some((n) => n.nodeType === 3 && n.textContent.trim()) : false;
    return { i: Number(el.dataset.qaI), href,
      frag: link && /^#./.test(href) ? !!(document.getElementById(
        href.slice(1)) || document.getElementById(
        (() => { try { return decodeURIComponent(href.slice(1)); }
        catch { return ''; } })())) : true,
      inline: link && getComputedStyle(el).display === 'inline' && own,
      tab: !el.disabled && el.tabIndex >= 0 && stops(el) };
  });
}

/** Click each read control with navigation and submit held back; an
 * error a handler throws reaches the page-error listener. */
export function clickAll() {
  const stop = (e) => e.preventDefault();
  document.addEventListener('click', stop, true);
  document.addEventListener('submit', stop, true);
  for (const el of document.querySelectorAll('[data-qa-i]')) {
    if (!el.disabled) el.click();
  }
  document.removeEventListener('click', stop, true);
  document.removeEventListener('submit', stop, true);
}

/** Every visible form with its action and the handler it names. */
export function readForms() {
  return [...document.forms].filter((f) => f.checkVisibility()).map((f) => ({
    what: `<form${f.id ? `#${f.id}` : ''}>`,
    action: f.getAttribute('action') ?? '',
    handler: f.getAttribute('data-handler') ?? '' }));
}

/** 'snap' records how each read control looks at rest; 'read' reports
 * the focused one and whether focus changed how it looks. */
export function focusProbe(mode) {
  const sig = (el) => { const s = getComputedStyle(el);
    return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow,
      s.borderColor, s.backgroundColor, s.color, s.textDecorationLine]
      .join('|'); };
  if (mode === 'snap') {
    window.scrollTo(0, 0);
    document.activeElement?.blur();
    window.__qaSig = {};
    document.querySelectorAll('[data-qa-i]').forEach((el) => {
      window.__qaSig[el.dataset.qaI] = sig(el); });
    return null;
  }
  const el = document.activeElement;
  const i = el?.dataset?.qaI;
  if (i === undefined) return null;
  return { i: Number(i), shows: sig(el) !== window.__qaSig[i] };
}

/** A small accessibility read: alt text, names, ids and the language. */
export function a11yRead() {
  const out = [];
  const seen = new Set();
  const text = (el) => (el.innerText || '').trim();
  const named = (el) => {
    const by = (el.getAttribute('aria-labelledby') || '').split(' ')
      .map((id) => document.getElementById(id)?.innerText || '').join('');
    return by.trim() || el.getAttribute('aria-label')
      || [...(el.labels ?? [])].map(text).join('').trim() || text(el)
      || el.getAttribute('title') || el.querySelector('img[alt]')
        ?.getAttribute('alt') || (/^(button|submit|reset)$/.test(el.type)
        ? el.value : '') || '';
  };
  if (!document.documentElement.getAttribute('lang'))
    out.push('the page sets no lang');
  for (const im of document.images) if (!im.hasAttribute('alt'))
    out.push(`image ${im.getAttribute('src') ?? ''} has no alt`);
  for (const el of document.querySelectorAll('[data-qa-i]'))
    if (!named(el)) out.push(`<${el.tagName.toLowerCase()}> has no name`);
  for (const el of document.querySelectorAll('[id]')) {
    if (seen.has(el.id)) out.push(`id "${el.id}" is used twice`);
    seen.add(el.id);
  }
  return out;
}
