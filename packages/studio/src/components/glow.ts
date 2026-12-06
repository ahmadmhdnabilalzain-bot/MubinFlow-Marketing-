import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p } from '../props';
import { exitFade } from '../textkit';

interface Props {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  breathe: number;
  period: number;
  fadeIn: number;
  exitFrames: number;
}

const rgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16)];

/** Strength at local frame f: eased fade in, a slow sine breath. */
export function glowStrength(pr: Props, f: number, length: number): number {
  const fade = pr.fadeIn > 0 ? ease('standard', progress(f, 0, pr.fadeIn)) : 1;
  const wave = Math.sin((f / pr.period) * Math.PI * 2);
  const out = exitFade({ frame: f, length } as Ctx, pr.exitFrames);
  return pr.intensity * fade * out * (1 + pr.breathe * wave);
}

// The drawing is a pure function of the closed-over frame and props:
// the page calls it once, after attaching the canvas.
function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { width: w, height: h } = ctx.canvas;
  const k = Math.min(1, glowStrength(pr, ctx.frame, ctx.length));
  const [r, g, b] = rgb(pr.color);
  const draw = (cv: HTMLCanvasElement): void => {
    const c = cv.getContext('2d');
    if (!c) return;
    const cx = pr.x * w;
    const cy = pr.y * h;
    const grad = c.createRadialGradient(cx, cy, 0, cx, cy, pr.radius * w);
    // Eased falloff in stops, so the edge has no visible ring.
    for (const [s, a] of [[0, 1], [0.25, 0.7], [0.5, 0.35], [0.75, 0.1],
      [1, 0]] as const) {
      grad.addColorStop(s, `rgba(${r},${g},${b},${a * k})`);
    }
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
  };
  return [{ key: 'glow', tag: 'canvas', size: { w, h }, draw,
    style: { position: 'absolute', left: 0, top: 0, width: w, height: h,
      mixBlendMode: 'screen' } }];
}

export const glow = defineComponent<Props>({
  meta: {
    id: 'glow',
    family: 'picture',
    purpose: 'A soft pool of light drawn on a canvas, screened over the '
      + 'picture: warms a corner, lifts a product, or breathes slowly '
      + 'behind type. Also the reference for plugging a canvas drawing '
      + 'in as a component.',
    notFor: 'Hiding a weak picture; strong colour that changes the '
      + 'brand colours; text legibility (the picture scrim does that).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { x: 0.7, y: 0.3, radius: 0.6, color: '#ffb35c',
        intensity: 0.5, fadeIn: 20 },
    },
  },
  props: [
    p.num('x', 'Centre across the frame, 0 left to 1 right.',
      { def: 0.5, min: -0.5, max: 1.5 }),
    p.num('y', 'Centre down the frame, 0 top to 1 bottom.',
      { def: 0.5, min: -0.5, max: 1.5 }),
    p.num('radius', 'Radius as a share of the frame width.',
      { def: 0.6, min: 0.05, max: 3 }),
    p.color('color', 'Light colour.', { def: '#ffb35c' }),
    p.num('intensity', 'Peak strength, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.num('breathe', 'Slow swell as a share of the strength.',
      { def: 0, min: 0, max: 0.5 }),
    p.int('period', 'Frames in one breath.', { def: 90, min: 20, max: 600 }),
    p.int('fadeIn', 'Frames to fade in; 0 for a cut.',
      { def: 0, min: 0, max: 120 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 120 }),
  ],
  render,
});
