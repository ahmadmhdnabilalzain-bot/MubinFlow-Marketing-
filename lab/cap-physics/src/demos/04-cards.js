import { dropCards } from '../lib/dropper.js';
import { note, params } from '../lib/util.js';

const q = params();
const features = document.getElementById('features');
const grid = document.getElementById('grid');
const cards = [...grid.querySelectorAll('.card')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let run = null;

// Reduced motion, ?static, or no run yet: cards are simply in place.
function land(st) {
  st.done = true;
  st.el.style.transform = '';
  st.el.classList.add('live');
}

function settleAll() {
  if (!run) { cards.forEach((c) => c.classList.add('live')); return; }
  run.state.forEach(land);
  finish();
}

function finish() {
  if (!run || run.closed) return;
  run.closed = true;
  cancelAnimationFrame(run.raf);
  run.sim.dispose();
  features.classList.add('landed');
  note('landed: world freed, cards back in flow');
}

const EASE = 0.25; // seconds to glide the last few pixels into the slot

function paint() {
  const { state, PX, alpha } = run;
  const f = run.ease === null ? 1 : run.ease / EASE;
  for (const st of state) {
    if (!st.item || st.done) continue;
    const { prev, cur, cq } = st.item;
    const x = prev.x + (cur.x - prev.x) * alpha;
    const y = prev.y + (cur.y - prev.y) * alpha;
    const dx = (x - st.s.x) * PX * f, dy = -(y - st.s.y) * PX * f;
    const a = -2 * Math.atan2(cq.z, cq.w) * f;
    st.el.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${a}rad)`;
  }
}

function frame(dt) {
  const { sim, state } = run;
  run.t += dt;
  for (const st of state) if (!st.item && run.t >= st.t) run.spawn(st);
  run.alpha = sim.update(dt);
  checkRest(dt);
  if (!run.closed) paint();
}

// Rest = every card spawned and slow for 0.35 s, then glide and free.
function checkRest(dt) {
  if (run.ease !== null) {
    run.ease -= dt;
    if (run.ease <= 0) { settleAll(); return; }
  } else if (run.state.every((st) => st.item)) {
    const top = Math.max(...run.state.map((st) => {
      const v = st.item.body.linvel();
      return Math.hypot(v.x, v.y);
    }));
    run.still = top < 0.08 ? run.still + dt : 0;
    if (run.still > 0.35 || run.t > 6) run.ease = EASE;
  }
  if (!run.closed && !run.manual) run.raf = requestAnimationFrame(tickOf);
}

let last = 0;
function tickOf(now) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
  last = now;
  frame(dt);
}

async function start() {
  if (run) finish();
  features.classList.remove('landed');
  cards.forEach((c) => { c.classList.remove('live'); c.style.transform = ''; });
  const r = await dropCards(grid, cards);
  run = { ...r, t: 0, alpha: 1, raf: 0, closed: false, ease: null,
    manual: q.has('manual'),
    still: 0 };
  note('falling');
  if (q.has('manual')) { window.__cards.ready = true; return; }
  last = 0;
  run.raf = requestAnimationFrame(tickOf);
}

window.__cards = {
  ready: false, start,
  advance(sec) {
    const n = Math.round(sec * 60);
    for (let i = 0; i < n && !run.closed; i += 1) frame(1 / 60);
  },
};

features.addEventListener('focusin', settleAll);
document.getElementById('replay').addEventListener('click', start);

if (reduce || q.has('static')) {
  cards.forEach((c) => c.classList.add('live'));
  features.classList.add('landed');
} else if (q.has('manual')) {
  start();
} else {
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
  }, { threshold: 0.35 });
  io.observe(grid);
}
window.__ready = true;
