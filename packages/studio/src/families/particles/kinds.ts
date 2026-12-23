// The three kinds: how one particle is placed at an age, and how it
// is painted. Placement is pure; paint takes a 2d context.
import {
  ballistic, headingOf, type Env, type Kind, type Particle, type Props,
} from './emitter';

const RAD = Math.PI / 180;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const rgb = (hex: string): string => [1, 3, 5].map((i) =>
  parseInt(hex.slice(i, i + 2), 16)).join(',');

const colourOf = (u: number): 0 | 1 | 2 => (u < 1 / 3 ? 0 : u < 2 / 3 ? 1 : 2);

/** Fade in over a few frames and out over the last quarter. */
const envelope = (age: number, life: number, fps: number): number =>
  clamp01(age * fps / 4) * clamp01((1 - age * fps / life) * 4);

function confetti(
  pr: Props, u: readonly number[], t: number, env: Env, slot: number,
): Particle {
  const s = env.canvas.width / 1080;
  const w = env.canvas.width;
  const v0 = pr.speed * w * (0.45 + 0.55 * (u[2] as number));
  const b = ballistic(v0, headingOf(pr, u), pr.gravity * w, pr.drag, t);
  const size = pr.size * s * (0.7 + 0.6 * (u[3] as number));
  const sway = Math.sin((u[6] as number) * 6.283 + t * 5) * pr.sway * s;
  const x = pr.x * w + b.dx + sway;
  const y = pr.y * env.canvas.height + b.dy;
  const turn = ((u[4] as number) - 0.5) * 2 * pr.spin * RAD;
  return { slot, x, y, r: size * 0.6, size,
    rot: (u[6] as number) * 6.283 + turn * t,
    flip: Math.cos((u[7] as number) * 6.283 + t * (4 + 6 * (u[5] as number))),
    alpha: envelope(t, pr.life, env.fps) * pr.opacity,
    colour: colourOf(u[5] as number), dx: b.ux, dy: b.uy, age: t };
}

function dust(
  pr: Props, u: readonly number[], t: number, env: Env, slot: number,
): Particle {
  const s = env.canvas.width / 1080;
  const w = env.canvas.width;
  const x0 = (pr.x + ((u[1] as number) - 0.5) * pr.area) * w;
  const y0 = (pr.y + ((u[2] as number) - 0.5) * pr.area)
    * env.canvas.height;
  const v0 = pr.speed * w * (0.3 + 0.7 * (u[4] as number));
  const b = ballistic(v0, pr.angle * RAD, pr.gravity * w, pr.drag, t);
  const sway = Math.sin((u[6] as number) * 6.283 + t * 1.3) * pr.sway * s;
  const size = pr.size * s * (0.5 + (u[3] as number));
  const glint = 0.65 + 0.35 * Math.sin((u[7] as number) * 6.283 + t * 3);
  const swell = Math.sin(Math.PI * clamp01(t * env.fps / pr.life));
  return { slot, x: x0 + b.dx + sway, y: y0 + b.dy, r: size, size,
    rot: 0, flip: 1, alpha: swell * glint * pr.opacity,
    colour: colourOf(u[5] as number), dx: b.ux, dy: b.uy, age: t };
}

/** How long a spark's tail is drawn: longer when it flies faster, but
 * never more than 7.5 times its width. */
export const tailOf = (size: number, speed: number): number =>
  Math.min(size * 7.5, Math.max(size, speed * 0.04));

function sparks(
  pr: Props, u: readonly number[], t: number, env: Env, slot: number,
): Particle {
  const s = env.canvas.width / 1080;
  const w = env.canvas.width;
  const v0 = pr.speed * w * (0.4 + 0.6 * (u[2] as number));
  const b = ballistic(v0, headingOf(pr, u), pr.gravity * w, pr.drag, t);
  const size = pr.size * s * (0.6 + 0.8 * (u[3] as number));
  const tail = tailOf(size, Math.hypot(b.ux, b.uy) || 1);
  // What clamp keeps inside is the head and its whole tail.
  return { slot, x: pr.x * w + b.dx, y: pr.y * env.canvas.height + b.dy,
    r: Math.max(size * 3, tail + size / 2), size, rot: 0, flip: 1,
    alpha: clamp01(1 - t * env.fps / pr.life) * pr.opacity,
    colour: colourOf(u[5] as number), dx: b.ux, dy: b.uy, age: t };
}

export type Painter = (
  c: CanvasRenderingContext2D, q: Particle, rgbOf: string,
) => void;

const paintConfetti: Painter = (c, q, col) => {
  const h = Math.max(0.12, Math.abs(q.flip)) * q.size * 0.55;
  c.save();
  c.translate(q.x, q.y);
  c.rotate(q.rot);
  c.fillStyle = `rgba(${col},${q.alpha * (0.7 + 0.3 * Math.abs(q.flip))})`;
  c.fillRect(-q.size / 2, -h / 2, q.size, h);
  c.restore();
};

const paintDust: Painter = (c, q, col) => {
  const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
  g.addColorStop(0, `rgba(${col},${q.alpha})`);
  g.addColorStop(0.5, `rgba(${col},${q.alpha * 0.35})`);
  g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(q.x, q.y, q.r, 0, Math.PI * 2);
  c.fill();
};

const paintSparks: Painter = (c, q, col) => {
  const n = Math.hypot(q.dx, q.dy) || 1;
  const len = tailOf(q.size, n);
  c.strokeStyle = `rgba(${col},${q.alpha})`;
  c.lineWidth = q.size;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(q.x, q.y);
  c.lineTo(q.x - (q.dx / n) * len, q.y - (q.dy / n) * len);
  c.stroke();
};

export interface KindDef {
  place: (pr: Props, u: readonly number[], t: number, env: Env,
    slot: number) => Particle;
  paint: Painter;
  blend: string;
}

export const KINDS: Record<Kind, KindDef> = {
  confetti: { place: confetti, paint: paintConfetti, blend: 'normal' },
  dust: { place: dust, paint: paintDust, blend: 'screen' },
  sparks: { place: sparks, paint: paintSparks, blend: 'plus-lighter' },
};

export const KIND_IDS = Object.keys(KINDS) as readonly Kind[];

/** The painted colour of a particle as 'r,g,b'. */
export const rgbOf = (pr: Props, q: Particle): string =>
  rgb([pr.color, pr.accent, pr.tint][q.colour] as string);
