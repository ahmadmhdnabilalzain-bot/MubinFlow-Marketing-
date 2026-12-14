// Live canvas: a field of ticks that turn to face the pointer.
// Still poster when motion is reduced or the tab is hidden.
import { reduced } from './motion.js';

const CELL = 30;

export function needleField(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, cols = 0, rows = 0, ang = [];
  const ptr = { x: -999, y: -999, on: false };
  let raf = 0, t = 0, visible = true;

  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
    ang = new Float32Array(cols * rows);
    draw(0);
  }

  // Target angle: face the pointer, else a slow drifting wave.
  function target(cx, cy, i, j, time) {
    if (ptr.on) return Math.atan2(ptr.y - cy, ptr.x - cx);
    return Math.sin(i * 0.22 + time) + Math.cos(j * 0.19 - time * 0.8);
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const cx = i * CELL + CELL / 2, cy = j * CELL + CELL / 2;
        const k = j * cols + i;
        const a = target(cx, cy, i, j, time);
        ang[k] += Math.atan2(Math.sin(a - ang[k]),
          Math.cos(a - ang[k])) * (reduced() ? 1 : 0.12);
        const d = Math.hypot(ptr.x - cx, ptr.y - cy);
        const near = ptr.on ? Math.max(0, 1 - d / 220) : 0;
        const len = 11 + near * 16;
        ctx.strokeStyle = near > 0.15 ? '#d8431f' : '#15110c';
        ctx.lineWidth = 2 + near * 1.4;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang[k]) * len / 2,
          cy - Math.sin(ang[k]) * len / 2);
        ctx.lineTo(cx + Math.cos(ang[k]) * len / 2,
          cy + Math.sin(ang[k]) * len / 2);
        ctx.stroke();
      }
    }
  }

  function frame() {
    t += 0.012;
    if (!ptr.on && !reduced()) { /* idle drift only */ }
    draw(t);
    raf = visible && !reduced() ? requestAnimationFrame(frame) : 0;
  }

  const move = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
  };
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', move, { passive: true });
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !reduced()) raf = requestAnimationFrame(frame);
  }).observe(canvas);
  size();
  // Settle the poster so a still frame already has structure.
  for (let i = 0; i < 40; i += 1) draw(t += 0.012);
  if (!reduced()) raf = requestAnimationFrame(frame);
}
