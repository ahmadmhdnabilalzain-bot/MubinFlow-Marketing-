// Frame sequence on a pinned canvas, scrubbed by Lenis.
import { Sequence, pickSet, supportsAvif, SETS } from '../lib/seq.js';
import { makePainter } from '../lib/draw.js';
import { startScroll, reducedMotion, query } from '../lib/scroll.js';
import { applyBeats, BEATS } from '../lib/beats.js';
import { mountStills } from '../lib/stills.js';

const MAX_GAP = 15;                // one keyframe step
const SCROLL_SVH = { 'desk-l': 480, 'desk-s': 480, phone: 300 };

function buildBeats(pin) {
  return BEATS.map((b) => {
    const el = document.createElement('section');
    el.className = 'beat';
    el.innerHTML = `<div class="tag">${b.tag}</div><h2>${b.h}</h2>` +
      `<p>${b.p}</p>`;
    pin.append(el);
    return el;
  });
}

function hudText(seq, frame, fmt) {
  const med = [...seq.decodeMs].sort((a, b) => a - b)
    [Math.floor(seq.decodeMs.length / 2)] || 0;
  return `${seq.set} ${fmt} | frame ${frame}/${seq.n - 1} | ` +
    `${seq.blobs.size}/${seq.n} fetched ${(seq.bytes / 1024).toFixed(0)} KB` +
    ` | ${seq.bitmaps.size} decoded | decode ${med.toFixed(1)} ms`;
}

export async function run({ beats = true } = {}) {
  if (reducedMotion()) {
    mountStills(document.getElementById('stills'));
    window.__ready = true;
    return;
  }
  const q = query();
  const set = q.get('set') ||
    pickSet(innerWidth, innerHeight, devicePixelRatio);
  const fmt = q.get('fmt') ||
    ((await supportsAvif()) ? 'avif' : 'webp');
  const film = document.querySelector('main.film');
  film.style.height = `${SCROLL_SVH[set]}svh`;
  const pin = film.querySelector('.pin');
  const els = beats ? buildBeats(pin) : [];
  const hud = document.getElementById('hud');
  hud.hidden = !q.get('hud');
  const seq = new Sequence({ set, ext: fmt });
  const canvas = document.getElementById('c');
  // Poster under a hidden canvas: no black flash, no wrong frame while
  // the keyframes arrive. The canvas shows on its first honest paint.
  const kind = set === 'phone' ? 'phone' : 'desk';
  pin.style.background = `var(--bg) url(/seq/still/${kind}-0.webp) ` +
    'center / cover no-repeat';
  canvas.style.visibility = 'hidden';
  const painter = makePainter(canvas);
  let frame = 0, shown = -1;
  startScroll((p) => {
    frame = Math.round(p * (seq.n - 1));
    const key = Math.round(p * 149);
    applyBeats(els, key);
    seq.focus(frame);
    const at = seq.bitmaps.has(frame) ? frame : seq.nearestIndex(frame);
    // Never paint a frame far from the playhead: keep the poster.
    const near = Math.abs(at - frame) <= MAX_GAP;
    if (near && painter.paint(seq.bitmaps.get(at))) {
      canvas.style.visibility = 'visible';
    }
    if (shown !== frame) {
      shown = frame;
      if (!hud.hidden) hud.textContent = hudText(seq, frame, fmt);
    }
    window.__seq = { set, fmt, frame, painted: near ? at : 0, bytes: seq.bytes,
      decodeMs: seq.decodeMs };
  });
  addEventListener('resize', () => painter.reset());
  await seq.fetchAll();
  window.__ready = true;
}
