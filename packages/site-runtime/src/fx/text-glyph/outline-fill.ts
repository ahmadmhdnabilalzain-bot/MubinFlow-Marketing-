// The words appear as a hairline outline, wiped on along the reading
// direction, then fill. Plain CSS on the element's own text: no SVG
// path (4sf), no gradient (4se C). The wipe and the fill follow a
// spring (stiffness 300, damping 28, mass 0.8: 4sd s5). Reduced motion
// lands on the filled words at once.
import { planGlyph } from "./plan";

export interface OutlineFillOptions {
  reducedMotion?: boolean; seconds?: number | undefined;
  fillSeconds?: number;
  strokePx?: number;
}
export interface OutlineFill {
  animations: Animation[]; finished: Promise<void>; revert: () => void;
}
export type OutlineFillResult = OutlineFill | { reason: string };

/** The step response of that spring as a CSS linear() easing. */
export function springEasing(k = 300, c = 28, m = 0.8, n = 24): string {
  const w = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m));
  const wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
  const y = (t: number) => 1 - Math.exp(-z * w * t) *
    (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
  const end = 1.2;
  return `linear(${Array.from({ length: n + 1 }, (_, i) =>
    y((i / n) * end).toFixed(3)).join(", ")})`;
}

export function outlineFill(el: HTMLElement, o: OutlineFillOptions = {}):
  OutlineFillResult {
  const plan = planGlyph(el.textContent ?? "", "outline-fill");
  if (!plan.ok) return { reason: plan.reason };
  if (o.reducedMotion) {
    return { animations: [], finished: Promise.resolve(), revert: () => 0 };
  }
  const saved = el.getAttribute("style");
  const colour = getComputedStyle(el).color;
  const rtl = getComputedStyle(el).direction === "rtl";
  const px = Math.min(o.strokePx ?? 1, 1.25);
  const hidden = rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  el.style.setProperty("-webkit-text-stroke", `${px}px ${colour}`);
  el.style.color = "transparent";
  const wipe = el.animate([{ clipPath: hidden }, { clipPath: "inset(0)" }],
    { duration: (o.seconds ?? 1) * 1000, easing: springEasing(),
      fill: "both" });
  const fill = el.animate([{ color: "transparent" }, { color: colour }],
    { duration: (o.fillSeconds ?? 0.5) * 1000, delay: (o.seconds ?? 1) * 1000,
      easing: "ease-out", fill: "forwards" });
  const finished = fill.finished.then(() => undefined, () => undefined);
  return { animations: [wipe, fill], finished, revert: () => {
    wipe.cancel(); fill.cancel();
    if (saved === null) el.removeAttribute("style");
    else el.setAttribute("style", saved);
  } };
}
