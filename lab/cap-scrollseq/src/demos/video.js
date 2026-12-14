// The same film as a scrubbed <video>: seek on scroll, coalesced.
import { startScroll, reducedMotion, query } from '../lib/scroll.js';
import { applyBeats, BEATS } from '../lib/beats.js';
import { mountStills } from '../lib/stills.js';

const FPS = 30, FRAMES = 150;

function pickSource(video, q) {
  const phone = innerWidth < 700 || innerHeight > innerWidth;
  const clip = q.get('clip', 'intra');       // intra | gop (desktop only)
  const can = (t) => video.canPlayType(t) !== '';
  const type = q.get('type', can('video/webm; codecs="vp9"') ? 'webm' : 'mp4');
  const set = phone ? 'phone' : 'desk';
  const name = `film-${set}-${phone ? 'intra' : clip}.${type}`;
  return { src: `/seq/film/${name}`, name, phone };
}

// Seek coalescing: at most one seek in flight; always chase the latest
// target. Records the cost of every seek for the lab report.
function makeScrubber(video, stats) {
  let target = 0, busy = false, t0 = 0;
  const go = () => {
    if (busy || Math.abs(video.currentTime - target) < 0.5 / FPS) return;
    busy = true;
    t0 = performance.now();
    video.currentTime = target;
  };
  video.addEventListener('seeked', () => {
    stats.seeks.push(performance.now() - t0);
    busy = false;
    go();
  });
  return (time) => { target = time; go(); };
}

export async function run({ beats = true } = {}) {
  if (reducedMotion()) {
    mountStills(document.getElementById('stills'));
    window.__ready = true;
    return;
  }
  const q = query();
  const video = document.getElementById('v');
  const film = document.querySelector('main.film');
  const pin = film.querySelector('.pin');
  const { src, name, phone } = pickSource(video, q);
  film.style.height = phone ? '300svh' : '480svh';
  video.poster = `/seq/still/${phone ? 'phone' : 'desk'}-0.webp`;
  Object.assign(video, { muted: true, playsInline: true, preload: 'auto' });
  video.src = src;
  const stats = { name, seeks: [] };
  const seek = makeScrubber(video, stats);
  const els = beats ? BEATS.map((b) => {
    const el = document.createElement('section');
    el.className = 'beat';
    el.innerHTML = `<div class="tag">${b.tag}</div><h2>${b.h}</h2>` +
      `<p>${b.p}</p>`;
    pin.append(el);
    return el;
  }) : [];
  const hud = document.getElementById('hud');
  hud.hidden = !q.get('hud');
  startScroll((p) => {
    const f = Math.round(p * (FRAMES - 1));
    applyBeats(els, f);
    // Aim at the clip's own last frame: the phone clip is shorter.
    const last = (video.duration || FRAMES / FPS) - 1 / FPS;
    seek(Math.round(p * last * FPS) / FPS);
    if (!hud.hidden) hud.textContent = `${name} | frame ${f} | ` +
      `${stats.seeks.length} seeks`;
    window.__video = { stats, frame: f, time: video.currentTime };
  });
  video.addEventListener('loadeddata', () => { window.__ready = true; });
}
