import { decay, Spring, startLoop, Velocity } from '../lib/motion.js';
import { note } from '../lib/util.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const skews = [...document.querySelectorAll('.skew')];
const plates = [...document.querySelectorAll('.plate')].map((el) => ({
  el, w: Number(el.dataset.weight),
  // Heavier plate: lower frequency, a little less damping = more lag
  // and a visible overshoot.
  spring: new Spring(0, { w: 9 / Number(el.dataset.weight), z: 0.42 }),
}));
const follower = document.querySelector('.follower');
const vel = new Velocity(12);
const ptr = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
const pos = { x: ptr.x, y: ptr.y, vx: 0, vy: 0 };
const state = { v: 0, skew: 0, lag: 0 };

const SKEW_PER_PX_S = 0.004; // deg per px/s of scroll speed
const SKEW_MAX = 9; // deg

function tick(dt) {
  const v = vel.step(scrollY, dt);
  const skew = Math.max(-SKEW_MAX, Math.min(SKEW_MAX, v * SKEW_PER_PX_S));
  for (const el of skews) {
    el.style.transform = `skewY(${(-skew).toFixed(3)}deg)`;
  }
  // Each plate trails the scroll: its spring chases the page position,
  // the difference is applied as an offset.
  for (const p of plates) {
    p.spring.target = scrollY;
    const lag = p.spring.step(dt) - scrollY;
    p.el.style.transform = `translate3d(0,${(-lag).toFixed(2)}px,0)`;
    state.lag = lag;
  }
  moveFollower(dt);
  state.v = v; state.skew = skew;
}

function moveFollower(dt) {
  if (!ptr.seen) return;
  const nx = decay(pos.x, ptr.x, 11, dt), ny = decay(pos.y, ptr.y, 11, dt);
  pos.vx = (nx - pos.x) / dt; pos.vy = (ny - pos.y) / dt;
  pos.x = nx; pos.y = ny;
  const sp = Math.hypot(pos.vx, pos.vy);
  const stretch = 1 + Math.min(0.9, sp / 1600);
  const ang = Math.atan2(pos.vy, pos.vx);
  follower.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`
    + ` rotate(${ang}rad) scale(${stretch}, ${1 / Math.sqrt(stretch)})`;
}

if (!reduce) {
  if (fine) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!ptr.seen) { pos.x = e.clientX; pos.y = e.clientY; }
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true;
      document.documentElement.classList.add('has-follower');
    }, { passive: true });
  }
  const loop = startLoop(tick);
  window.__inertia = { state, loop };
  note('loop on; pauses when the tab is hidden');
} else {
  note('reduced motion: static layout, no loop');
  window.__inertia = { state, loop: null };
}
window.__ready = true;
