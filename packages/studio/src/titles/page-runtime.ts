// The page's own script and style, kept as text. Sizes are fitted so
// that the words stay inside the safe area at the end of the drift.
export const CSS = `html,body{margin:0;background:transparent;
overflow:hidden}canvas,#stage{position:absolute;left:0;top:0}
.line{position:absolute;white-space:nowrap;line-height:1.25;
text-align:center;font-weight:normal;font-synthesis:none;
text-shadow:0 0.04em 0.18em rgba(0,0,0,0.55)}`;

export const PAGE_JS = `
window.VIDEO = { w: D.w, h: D.h, duration: D.seconds, fps: D.fps };
const stage = document.getElementById('stage');
const ctx = document.getElementById('fx').getContext('2d');
const items = [];
function add(el, hit) {
  stage.appendChild(el); items.push({ el, hit }); return el;
}
function line(text, family, size, colour, track, hit) {
  const el = document.createElement('div');
  el.className = 'line'; el.textContent = text;
  el.dir = /[\\u0600-\\u06ff]/.test(text) ? 'rtl' : 'ltr';
  // an Arabic face reads smaller than a Latin one at the same size
  if (el.dir === 'rtl') size *= 1.25;
  el.style.fontFamily = family; el.style.color = colour;
  el.style.letterSpacing = track / 1000 + 'em';
  // the space after the last letter would push the line off centre
  el.style.textIndent = track / 1000 + 'em';
  el.style.fontSize = size + 'px';
  add(el, hit);
  const max = D.safe.w / D.drift * 0.98;
  if (el.offsetWidth > max) {
    el.style.fontSize = Math.floor(size * max / el.offsetWidth) + 'px';
  }
  return el;
}
function box(w, h, css, hit) {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;width:' + w + 'px;height:' + h
    + 'px;' + css;
  return add(el, hit);
}
function place(el, top) {
  el.style.top = top + 'px';
  el.style.left = (D.w - el.offsetWidth) / 2 + 'px';
  return top + el.offsetHeight;
}
function stack(list, gap, at) {
  const total = list.reduce((s, e) => s + e.offsetHeight, 0)
    + gap * (list.length - 1);
  let y = at - total / 2;
  for (const e of list) y = place(e, y) + gap;
}
function build() {
  const u = Math.min(D.w, D.h), [h1, h2] = D.hits, t = D.track;
  if (D.layer === 'back') return;
  if (D.layer === 'front') {
    if (D.sub) {
      place(line(D.sub, 'ts', u * 0.042, D.white, t.sub, h2), D.subTop);
    }
    return;
  }
  const rule = () => box(u * 0.16, u * 0.006, 'background:' + D.accent, h1);
  if (D.piece === 'studio-mark') {
    const r = u * 0.24, ring = box(r, r, 'border:' + u * 0.008
      + 'px solid ' + D.accent + ';border-radius:50%;box-sizing:border-box',
    h1);
    const ini = document.createElement('div');
    ini.className = 'line'; ini.textContent = D.initial;
    ini.style.cssText += 'font-family:tw;font-size:' + r * 0.46
      + 'px;color:' + D.white + ';width:100%;top:' + r * 0.18 + 'px';
    ring.appendChild(ini);
    const list = [ring, line(D.words, 'tw', u * 0.07, D.white, t.words, h1)];
    if (D.sub) list.push(line(D.sub, 'ts', u * 0.034, D.accent, t.sub, h2));
    stack(list, u * 0.035, D.cy);
  } else if (D.piece === 'overlay') {
    const big = line(D.words, 'tw', u * 0.05, D.white, t.words, h1);
    const small = D.sub
      ? line(D.sub, 'ts', u * 0.032, D.white, t.sub, h1) : null;
    const pad = u * 0.03, inner = Math.max(big.offsetWidth,
      small ? small.offsetWidth : 0) + pad * 2;
    const tall = big.offsetHeight + (small ? small.offsetHeight : 0) + pad;
    const top = D.safe.y + D.safe.h - tall * D.drift;
    const panel = box(Math.min(inner, D.safe.w / D.drift), tall,
      'background:rgba(10,12,16,0.72);border-bottom:' + u * 0.007
      + 'px solid ' + D.accent + ';border-radius:' + u * 0.012 + 'px', h1);
    place(panel, top);
    stage.insertBefore(panel, big);
    const next = place(big, top + pad / 2);
    if (small) place(small, next);
  } else if (D.piece === 'closing') {
    const list = [line(D.words, 'tw', u * 0.1, D.white, t.words, h1),
      rule()];
    if (D.sub) list.push(line(D.sub, 'ts', u * 0.042, D.white, t.sub, h2));
    stack(list, u * 0.03, D.cy);
  } else {
    const list = [line(D.words, 'tw', u * 0.11, D.white, t.words, h1)];
    if (D.sub) list.push(rule(),
      line(D.sub, 'ts', u * 0.04, D.accent, t.sub, h2));
    stack(list, u * 0.03, D.cy);
  }
}
const ready = document.fonts.load('10px tw', D.words)
  .then(() => document.fonts.load('10px ts', D.sub || D.words))
  .then(() => {
    for (const f of document.fonts) {
      if (f.status === 'error') throw new Error('a letter face failed');
    }
    build();
  });
const arrive = (f, hit) => {
  const p = (f - (hit - D.arrivalFrames)) / D.arrivalFrames;
  return p <= 0 ? 0 : p >= 1 ? 1 : 1 - (1 - p) * (1 - p);
};
window.seek = async (s) => {
  await ready;
  const f = s * D.fps;
  if (D.layer !== 'words') drawFx(ctx, D, s, D.layer);
  const drift = 1 + (D.drift - 1) * Math.min(1, f / (D.frames - 1));
  const cx = D.w / 2;
  const cy = D.piece === 'overlay' ? D.safe.y + D.safe.h : D.cy;
  for (const { el, hit } of items) {
    const p = arrive(f, hit);
    const k = drift * (D.arrivalFrom + (1 - D.arrivalFrom) * p);
    el.style.transformOrigin = (cx - el.offsetLeft) + 'px '
      + (cy - el.offsetTop) + 'px';
    el.style.transform = 'scale(' + k + ')';
    el.style.opacity = p;
  }
};
`;
