// One movement: the next honey waits at the right edge, then comes to
// the front as its colour takes the room. It follows the reader's scroll.
const names = ['sidr', 'samar', 'ghaf'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const panes = [...document.querySelectorAll('.pane')];
const head = document.querySelector('header');
const track = document.querySelector('.track');
const tabs = [...document.querySelectorAll('[data-go]')];
const cv = document.getElementById('jars');
const g = cv.getContext('2d');
const frames = names.map((n) => Array.from({ length: 13 }, (_, i) => {
  const im = new Image();
  im.src = `jars/${n}-${i}.webp`;
  im.onload = () => ask();
  return im;
}));
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
let queued = false;
let count = 0;

function place(phone, w, h) {
  // x of the jar's middle, its height, and the frame (6 faces front)
  const front = { x: w * 0.5, h: h * (phone ? 0.6 : 0.84),
    y: h * (phone ? 0.52 : 0.6), f: 6 };
  const wait = { x: w * (phone ? 1.04 : 0.93), h: front.h * 0.58,
    y: front.y + front.h * 0.1, f: 2 };
  // it leaves back and up, so it never crosses the words below
  const gone = { x: -w * 0.3, h: front.h * 0.45, y: h * 0.42, f: 12 };
  return { front, wait, gone };
}
function jar(i, a, b, t) {
  const im = frames[i][Math.round(mix(a.f, b.f, t))];
  if (!im.complete || !im.naturalWidth) return;
  const hh = mix(a.h, b.h, t);
  const ww = hh * im.naturalWidth / im.naturalHeight;
  g.drawImage(im, mix(a.x, b.x, t) - ww / 2, mix(a.y, b.y, t) - hh / 2,
    ww, hh);
}
function draw() {
  queued = false;
  const d = Math.min(devicePixelRatio, 2);
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (cv.width !== w * d || cv.height !== h * d) {
    cv.width = w * d;
    cv.height = h * d;
  }
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, w, h);
  const span = track.offsetHeight - innerHeight;
  const at = clamp((scrollY - track.offsetTop) / span) * 2;
  const i = Math.min(1, Math.floor(at));
  // each step rests, moves through its middle, and rests again
  const t = ease(clamp((at - i - 0.18) / 0.64));
  panes.forEach((p, k) => {
    const shown = k <= i ? 1 : k === i + 1 ? t : 0;
    // a slanted edge that crosses from the right
    const x = 112 - shown * 124;
    p.style.setProperty('--cut', shown === 1 ? 'none'
      : `polygon(${x + 12}% 0,112% 0,112% 100%,${x}% 100%)`);
    words(p, i + t - k);
  });
  const { front, wait, gone } = place(w <= 700, w, h);
  const off = { ...wait, x: w * 1.4 };
  jar(i, front, gone, t);
  jar(i + 1, wait, front, t);
  if (i + 2 < names.length) jar(i + 2, off, wait, t);
  const now = Math.round(i + t);
  tabs.forEach((b, k) => b.setAttribute('aria-current', k === now));
  paintHeader(now);
}
// two names are never read together: the old one is gone before half way,
// the new one comes after; lines and button swap whole at the half
function words(p, u) {
  for (const el of p.querySelectorAll('.name, .ar, .say')) {
    el.style.opacity = clamp(1 - Math.abs(u) / 0.45);
  }
  p.querySelector('.name').style.translate = `0 ${-u * 14}svh`;
  const on = u > -0.5 && u <= 0.5;
  p.classList.toggle('on', on);
  p.inert = !on;
}
// the header is one band: it takes the next colour whole, never in halves
function paintHeader(k) {
  const s = getComputedStyle(panes[k]);
  head.style.background = s.getPropertyValue('--ground');
  head.style.color = s.getPropertyValue('--ink');
}
function ask() {
  if (!calm && !queued) {
    queued = true;
    requestAnimationFrame(draw);
  }
}
document.querySelectorAll('.buy').forEach((b, k) => {
  b.onclick = () => {
    if (b.classList.contains('done')) return;
    b.classList.add('done');
    b.textContent = `${tabs[k].textContent} is in your basket`;
    count += 1;
    document.getElementById('basket').textContent = `Basket ${count}`;
  };
});
tabs.forEach((b) => {
  b.onclick = () => {
    const k = Number(b.dataset.go);
    const top = calm ? panes[k].offsetTop + track.offsetTop
      : track.offsetTop + (k / 2) * (track.offsetHeight - innerHeight);
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  };
});
if (calm) document.documentElement.classList.add('calm');
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);
ask();
