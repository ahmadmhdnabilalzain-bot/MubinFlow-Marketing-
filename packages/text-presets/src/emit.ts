// Two ways out of a plan. `toAnims` feeds the motion-html runtime (a
// rendered clip); `toCss` is for a page. Both keep reduced motion: the
// whole line is shown and nothing moves.
import { REST } from "./plan";
import type { Plan, Props } from "./types";

export interface PxAnim {
  sel: string;
  start: number;
  dur: number;
  from: Props;
  to: Props;
  ease: string;
}

const PX: (keyof Props)[] = ["x", "y", "blur"];

/** The em offsets as pixels at a font size; other keys pass through. */
export function inPx(p: Props, size: number): Props {
  const out: Props = { ...p };
  for (const k of PX) if (out[k] !== undefined) out[k] = out[k]! * size;
  return out;
}

export function toAnims(plan: Plan, size: number, prefix = "g"): PxAnim[] {
  return plan.units.map((_, i) => {
    const tm = plan.timings[i]!;
    const f = plan.frames[i]!;
    // with less motion the unit holds its shown side, in or out
    const shown = plan.preset.kind === "in" ? f.to : f.from;
    return {
      sel: `#${prefix}${i}`,
      start: plan.reducedMotion ? 0 : tm.start,
      dur: plan.reducedMotion ? 0.001 : tm.dur,
      from: inPx(plan.reducedMotion ? shown : f.from, size),
      to: inPx(plan.reducedMotion ? shown : f.to, size),
      ease: plan.preset.ease,
    };
  });
}

const CSS_EASE: Record<string, string> = {
  linear: "linear", out: "cubic-bezier(.16,1,.3,1)",
  expo: "cubic-bezier(.19,1,.22,1)", back: "cubic-bezier(.34,1.56,.64,1)",
  spring: "cubic-bezier(.34,1.56,.64,1)", smooth: "ease-in-out",
  inOut: "cubic-bezier(.76,0,.24,1)",
};

const px = (n: number): string => String(Math.round(n * 1000) / 1000);

/** The hidden side of unit `i` as CSS variables, plus its delay. The
 * page sets this as the unit's style attribute. */
export function unitStyle(plan: Plan, i: number): string {
  const f = plan.frames[i]!;
  const o = { ...REST, ...(plan.preset.kind === "in" ? f.from : f.to) };
  const cut = px((1 - o.wipe) * 100) + "%";
  const [wl, wr] = plan.sign === 1 ? ["0%", cut] : [cut, "0%"];
  return `--o:${o.opacity};--x:${px(o.x)}em;--y:${px(o.y)}em;` +
    `--r:${px(o.rotate)}deg;--s:${px(o.scale)};--b:${px(o.blur)}em;` +
    `--wl:${wl};--wr:${wr};--d:${px(plan.timings[i]!.start)}s`;
}

const HIDDEN = "opacity:var(--o);transform:translate(var(--x),var(--y)) " +
  "rotate(var(--r)) scale(var(--s));filter:blur(var(--b));" +
  "clip-path:inset(0 var(--wr) 0 var(--wl))";
const SHOWN = "opacity:1;transform:none;filter:none;clip-path:none";

/** Page CSS for the plan's preset: one keyframes rule, each unit's
 * look and delay from its own variables (`unitStyle`). A joined
 * script gets no letter spacing, and reduced motion shows the line. */
export function toCss(plan: Plan, cls = "tp"): string {
  const name = `${cls}-${plan.preset.id}`;
  const inn = plan.preset.kind === "in";
  const [a, b] = inn ? [HIDDEN, SHOWN] : [SHOWN, HIDDEN];
  const rule = `@keyframes ${name}{from{${a}}to{${b}}}`;
  const gap = plan.cursive ? `.${cls}{letter-spacing:0}` : "";
  const unit = `.${cls}-u{display:inline-block;animation:${name} ` +
    `${px(plan.timings[0]!.dur)}s ${CSS_EASE[plan.preset.ease]} ` +
    `var(--d,0s) both}`;
  const still = `@media (prefers-reduced-motion:reduce){.${cls}-u{` +
    `animation:none;${SHOWN}}}`;
  return [rule, unit, gap, still].filter(Boolean).join("\n");
}
