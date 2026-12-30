// Live canvas: a field of ticks that turn toward the pointer.
// Reduced motion: one settled still frame. Paused off screen.
import { reduced } from './motion';

const CELL = 30;

export function needleField(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0, cols = 0, rows = 0, t = 0, raf = 0;
  let ang = new Float32Array(0);
  let visible = true;
  const ptr = { x: 0, y: 0, on: false };

  function size(): void {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
    ang = new Float32Array(cols * rows);
    settle();
  }

  // Face the pointer when there is one, else drift in a slow wave.
  function target(cx: number, cy: number, i: number, j: number): number {
    if (ptr.on) return Math.atan2(ptr.y - cy, ptr.x - cx);
    return Math.sin(i * 0.22 + t) + Math.cos(j * 0.19 - t * 0.8);
  }

  function tick(k: number, cx: number, cy: number, i: number, j: number) {
    const a = target(cx, cy, i, j);
    const ease = reduced() ? 1 : 0.12;
    ang[k] += Math.atan2(Math.sin(a - ang[k]), Math.cos(a - ang[k])) * ease;
    const near = ptr.on
      ? Math.max(0, 1 - Math.hypot(ptr.x - cx, ptr.y - cy) / 220) : 0;
    const len = 11 + near * 16, c = Math.cos(ang[k]), s = Math.sin(ang[k]);
    ctx!.strokeStyle = near > 0.15 ? '#d8431f' : '#15110c';
    ctx!.lineWidth = 2 + near * 1.4;
    ctx!.beginPath();
    ctx!.moveTo(cx - c * len / 2, cy - s * len / 2);
    ctx!.lineTo(cx + c * len / 2, cy + s * len / 2);
    ctx!.stroke();
  }

  function draw(): void {
    ctx!.clearRect(0, 0, w, h);
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        tick(j * cols + i, i * CELL + CELL / 2, j * CELL + CELL / 2, i, j);
      }
    }
  }

  function settle(): void {
    for (let n = 0; n < 40; n += 1) { t += 0.012; draw(); }
  }

  function frame(): void {
    t += 0.012;
    draw();
    raf = visible && !reduced() ? requestAnimationFrame(frame) : 0;
  }

  const point = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
  };
  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', point, { passive: true });
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf && !reduced()) raf = requestAnimationFrame(frame);
  }).observe(canvas);
  size();
  if (!reduced()) raf = requestAnimationFrame(frame);
}
