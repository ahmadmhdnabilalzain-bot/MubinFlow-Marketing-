// A mono split: two ghost copies of the words, in the text's own colour
// at half and a third strength, jitter a few pixels and settle. No hue
// (the pink and cyan of an RGB split are neon, 4sd s2). The real text
// stays in place; the ghosts are aria-hidden whole-word copies, and
// revert() removes them. It plays a few times and stops, never loops
// for ever. Reduced motion makes no ghost at all.
import { planGlyph } from "./plan";

export interface SplitOptions {
  reducedMotion?: boolean; shiftPx?: number | undefined;
  seconds?: number | undefined;
  times?: number;
}
export interface Split {
  layers: HTMLElement[]; animations: Animation[]; revert: () => void;
}
export type SplitResult = Split | { reason: string };

export const GHOST_OPACITY = [0.5, 0.3] as const;

export function splitSteps(shift: number): Keyframe[] {
  const at = (i: number, x: number, y: number, clip: string): Keyframe =>
    ({ offset: i, transform: `translate(${x}px, ${y}px)`, clipPath: clip });
  const full = "inset(0)";
  return [
    at(0, 0, 0, full), at(0.2, -shift, 0, "inset(10% 0 55% 0)"),
    at(0.4, shift, shift / 2, "inset(55% 0 10% 0)"),
    at(0.6, -shift / 2, -shift / 2, "inset(30% 0 30% 0)"),
    at(0.8, shift, 0, "inset(70% 0 0 0)"), at(1, 0, 0, full),
  ];
}

function layer(el: HTMLElement, text: string, i: number) {
  const l = el.ownerDocument.createElement("span");
  l.className = `tg-layer tg-layer-${i}`;
  l.textContent = text;
  l.setAttribute("aria-hidden", "true");
  l.style.cssText = "position:absolute;inset:0;pointer-events:none;" +
    `color:inherit;opacity:${GHOST_OPACITY[i]};white-space:inherit`;
  return l;
}

// The words of the line, without the layers an earlier call added.
function ownText(el: HTMLElement): string {
  return [...el.childNodes].filter((n) =>
    !(n instanceof Element && n.classList.contains("tg-layer")))
    .map((n) => n.textContent ?? "").join("").trim();
}

export function splitText(el: HTMLElement, o: SplitOptions = {}):
  SplitResult {
  const text = ownText(el);
  const plan = planGlyph(text, "split");
  if (!plan.ok) return { reason: plan.reason };
  if (o.reducedMotion) {
    return { layers: [], animations: [], revert: () => undefined };
  }
  const before = el.style.position;
  if (!before) el.style.position = "relative";
  const layers = [layer(el, text, 0), layer(el, text, 1)];
  el.append(...layers);
  const shift = Math.min(o.shiftPx ?? 3, 6);
  const dur = (o.seconds ?? 0.8) * 1000;
  const animations = layers.map((l, i) => l.animate(splitSteps(
    i === 0 ? shift : -shift), { duration: dur,
    iterations: Math.min(o.times ?? 2, 3), easing: "steps(6, end)" }));
  return { layers, animations, revert: () => {
    animations.forEach((x) => x.cancel());
    layers.forEach((l) => l.remove());
    if (!before) el.style.removeProperty("position");
  } };
}
