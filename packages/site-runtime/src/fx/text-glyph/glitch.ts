// Glitch and RGB-split text in the DOM. The real text stays in place;
// two pseudo-layers (copies of the words, never of single letters) sit
// over it in red and cyan and jitter in steps. The layers are hidden
// from screen readers and search, and revert() removes them. Under
// reduced motion no layer is made: the plain text shows.
import { planGlyph } from "./plan";

export interface GlitchOptions {
  reducedMotion?: boolean; shiftPx?: number; seconds?: number;
  colours?: [string, string];
}
export interface Glitch {
  layers: HTMLElement[]; animations: Animation[]; revert: () => void;
}
export type GlitchResult = Glitch | { reason: string };

export function glitchSteps(shift: number): Keyframe[] {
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

function layer(el: HTMLElement, text: string, colour: string, i: number) {
  const l = el.ownerDocument.createElement("span");
  l.className = `tg-layer tg-layer-${i}`;
  l.textContent = text;
  l.setAttribute("aria-hidden", "true");
  l.style.cssText = "position:absolute;inset:0;pointer-events:none;" +
    `color:${colour};mix-blend-mode:screen;white-space:inherit`;
  return l;
}

// The words of the line, without the layers an earlier call added.
function ownText(el: HTMLElement): string {
  return [...el.childNodes].filter((n) =>
    !(n instanceof Element && n.classList.contains("tg-layer")))
    .map((n) => n.textContent ?? "").join("").trim();
}

export function glitchText(el: HTMLElement, o: GlitchOptions = {}):
  GlitchResult {
  const text = ownText(el);
  const plan = planGlyph(text, "glitch");
  if (!plan.ok) return { reason: plan.reason };
  if (o.reducedMotion) {
    return { layers: [], animations: [], revert: () => undefined };
  }
  const before = el.style.position;
  if (!before) el.style.position = "relative";
  const [a, b] = o.colours ?? ["#ff2a55", "#18e0ff"];
  const layers = [layer(el, text, a, 0), layer(el, text, b, 1)];
  el.append(...layers);
  const shift = o.shiftPx ?? 4;
  const dur = (o.seconds ?? 0.6) * 1000;
  const animations = layers.map((l, i) => l.animate(glitchSteps(
    i === 0 ? shift : -shift), { duration: dur, iterations: Infinity,
    easing: "steps(6, end)" }));
  return { layers, animations, revert: () => {
    animations.forEach((x) => x.cancel());
    layers.forEach((l) => l.remove());
    if (!before) el.style.removeProperty("position");
  } };
}
