// Small canvas helpers: text that respects right-to-left, shapes.
export const C = {
  ink: '#10151c', ink2: '#161d26', ink3: '#1e2733', paper: '#f4f6f8',
  g100: '#e3e7ec', g300: '#b4bcc6', g500: '#8a94a1', g700: '#4a5461',
  vir: '#0b6b57', virD: '#4fbfa3',
};

export function makeCtx(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return { cv, g: cv.getContext('2d'), w, h };
}

// Flip an x position and an alignment for right-to-left layouts.
export function mx(c, rtl, x, wd = 0) {
  return rtl ? c.w - x - wd : x;
}

export function text(c, rtl, str, x, y, o = {}) {
  const g = c.g;
  const size = o.size || 40;
  const fam = rtl ? '"IBM Plex Sans Arabic","IBM Plex Sans"'
    : '"IBM Plex Sans","IBM Plex Sans Arabic"';
  g.font = `${o.weight || 600} ${size}px ${fam}`;
  g.fillStyle = o.color || C.ink;
  g.direction = rtl ? 'rtl' : 'ltr';
  g.textBaseline = 'alphabetic';
  const al = o.align || 'start';
  if (al === 'center') {
    g.textAlign = 'center'; g.fillText(str, x, y); return;
  }
  const left = (al === 'start') !== rtl;
  g.textAlign = left ? 'left' : 'right';
  g.fillText(str, rtl ? c.w - x : x, y);
}

export function rrect(c, x, y, w, h, r, fill, stroke, lw = 2) {
  const g = c.g;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

export function bar(c, rtl, x, y, w, h, fill) {
  rrect(c, mx(c, rtl, x, w), y, w, h, h / 2, fill);
}

export function circle(c, x, y, r, fill, stroke, lw = 2) {
  const g = c.g;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

export function grad(c, x0, y0, x1, y1, stops) {
  const gr = c.g.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  return gr;
}

// Several lines from one string split on a bar.
export function lines(c, rtl, str, x, y, step, o) {
  str.split('|').forEach((s, i) => text(c, rtl, s, x, y + i * step, o));
}

// The small "Example" tag every made-up piece carries.
export function exTag(c, rtl, label, x, y, dark) {
  const w = 40 + label.length * 20;
  rrect(c, mx(c, rtl, x, w), y, w, 44, 22, null,
    dark ? C.virD : C.vir, 3);
  text(c, rtl, label, x + 20, y + 31,
    { size: 26, color: dark ? C.virD : C.vir });
}
