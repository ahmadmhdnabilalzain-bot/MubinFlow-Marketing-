// In-page scans of controls and content. Run them with inPage() and
// the matching helper list: they are stringified into the page.

export const CTRL_SEL = 'a[href], button, [role=button], [role=tab]';

// A control a person can use: not hidden from people or assistive tech,
// not zero-size or offscreen, not disabled, and not click-through.
export function isLive(el, vertical) {
  if (el.closest('[aria-hidden="true"], [inert]')) return false;
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') {
    return false;
  }
  if (getComputedStyle(el).pointerEvents === 'none') return false;
  const o = { checkOpacity: true, checkVisibilityCSS: true };
  if (!el.checkVisibility(o)) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  if (r.right <= 0 || r.left >= innerWidth) return false;
  if (vertical && (r.bottom <= 0 || r.top >= innerHeight)) return false;
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (getComputedStyle(el).position === 'fixed') return true;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const c = getComputedStyle(p);
    if (c.overflowX !== 'visible' || c.overflowY !== 'visible') {
      const b = p.getBoundingClientRect();
      if (cx < b.left || cx > b.right || cy < b.top || cy > b.bottom) {
        return false;
      }
    }
    if (c.position === 'fixed') break;
  }
  return true;
}

// Centre of the largest line box: a link that wraps has an empty
// middle, so the centre of its bounding box is not on the link.
export function aimPoint(el) {
  const rects = [...el.getClientRects()].filter((q) => q.width > 0);
  let best = rects[0] || el.getBoundingClientRect();
  for (const q of rects) {
    if (q.width * q.height > best.width * best.height) best = q;
  }
  return { x: best.left + best.width / 2, y: best.top + best.height / 2 };
}

export function ctrlName(el) {
  const t = el.getAttribute('aria-label') || el.innerText
    || el.getAttribute('title') || el.tagName;
  return t.trim().replace(/\s+/g, ' ');
}

// Same link (href) with the same name is one control.
export function ctrlKey(el) {
  if (!el.href) {
    if (!el.dataset.bcK) el.dataset.bcK = String(Math.random());
    return el.dataset.bcK;
  }
  return `${el.href}|${ctrlName(el)}`;
}

// True when the hit is a fixed or sticky layer and the control is not:
// the control is simply scrolling under a header.
export function underLayer(el, hit) {
  const layer = (n) => {
    for (let p = n; p; p = p.parentElement) {
      if (/^(fixed|sticky)$/.test(getComputedStyle(p).position)) return true;
    }
    return false;
  };
  return Boolean(hit) && layer(hit) && !layer(el);
}

// Aim point of a control marked by markTargets.
// Also says whether that point lands on the control (not covered) and
// the padded box around it, for pixel comparison.
export function aimMarked(id) {
  const el = document.querySelector(`[data-bc-s="${id}"]`);
  if (!el) return null;
  const at = aimPoint(el);
  const hit = document.elementFromPoint(at.x, at.y);
  const r = el.getBoundingClientRect();
  const x = Math.max(0, r.left - 8);
  const y = Math.max(0, r.top - 8);
  return { ...at, on: Boolean(hit && (el.contains(hit) || hit.contains(el))),
    clip: { x, y, width: Math.min(r.width + 16, innerWidth - x),
      height: Math.min(r.height + 16, innerHeight - y) } };
}

export const CTRL_HELPERS = [isLive, ctrlName, ctrlKey, underLayer,
  aimPoint];

// Controls whose centre is in view: is the topmost element theirs?
// Covered means the point lands on something that is not the control,
// its descendant, or an ancestor link or button.
export function coverCheck(sel) {
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    if (!isLive(el, true)) continue;
    const { x: cx, y: cy } = aimPoint(el);
    if (cx < 0 || cy < 0 || cx >= innerWidth || cy >= innerHeight) continue;
    const hit = document.elementFromPoint(cx, cy);
    const owner = hit && hit.closest(sel);
    const ok = !hit || el.contains(hit)
      || Boolean(owner && (owner === el || owner.contains(el)))
      || Boolean(owner && el.href && owner.href === el.href)
      || underLayer(el, hit);
    const by = hit ? `${hit.tagName.toLowerCase()}.${hit.className}` : '';
    out.push({ k: ctrlKey(el), ok, by: String(by).slice(0, 60),
      label: ctrlName(el).slice(0, 40) });
  }
  return out;
}

// Pick a spread of interactive elements (two per class group).
export function markTargets(cap) {
  const sel = 'a[href], button:not([disabled]), [role=tab],'
    + ' [tabindex]:not([tabindex="-1"])';
  const seen = {};
  const keys = new Set();
  const picked = [];
  for (const el of document.querySelectorAll(sel)) {
    if (!isLive(el, false)) continue;
    const k = ctrlKey(el);
    if (keys.has(k)) continue;
    keys.add(k);
    const g = `${el.tagName}|${el.className}|${el.getAttribute('role')}`;
    seen[g] = (seen[g] || 0) + 1;
    if (seen[g] > 2 || picked.length >= cap) continue;
    el.dataset.bcS = String(picked.length);
    picked.push({ id: picked.length, label: ctrlName(el).slice(0, 40),
      group: g });
  }
  return { picked, total: keys.size };
}

// Viewport rectangles of media and image-backed boxes: content, not
// void. A gradient is not an image; html and body are never counted.
export function contentRects() {
  const out = [];
  for (const el of document.querySelectorAll('*')) {
    if (el === document.body || el === document.documentElement) continue;
    const media = /^(VIDEO|CANVAS|IMG|PICTURE|SVG|IFRAME)$/i.test(el.tagName);
    if (!media && !/url\(/.test(getComputedStyle(el).backgroundImage)) {
      continue;
    }
    if (!el.checkVisibility({ checkOpacity: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  }
  return out;
}

// A fixed or sticky consent, cookie or promo panel in the first view.
export function firstFrame() {
  const word = new RegExp('cookie|consent|gdpr|privacy|promo|offer|discount'
    + '|newsletter|subscribe|announcement|accept', 'i');
  const tag = new RegExp('cookie|consent|gdpr|onetrust|cmp|promo|banner'
    + '|popup|modal|newsletter|dialog|announcement', 'i');
  const area = innerWidth * innerHeight;
  const hits = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (!/^(fixed|sticky)$/.test(cs.position)) continue;
    if (cs.pointerEvents === 'none') continue;
    if (!el.checkVisibility({ checkOpacity: true,
      checkVisibilityCSS: true })) continue;
    const id = [el.id, String(el.className), el.getAttribute('role'),
      el.getAttribute('aria-label')].filter(Boolean).join(' ');
    const modal = el.getAttribute('aria-modal') === 'true';
    if (!(modal || tag.test(id)) || !word.test(el.innerText || '')) continue;
    if (hits.some((h) => h.el.contains(el))) continue;
    const r = el.getBoundingClientRect();
    const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (w > 0 && h > 0) hits.push({ el, cover: (w * h) / area });
  }
  const cover = Math.min(1, hits.reduce((n, h) => n + h.cover, 0));
  hits.sort((a, b) => b.cover - a.cover);
  const top = hits[0];
  const by = top ? `${top.el.tagName.toLowerCase()}.`
    + String(top.el.className).slice(0, 40) : '';
  return { cover, by };
}

