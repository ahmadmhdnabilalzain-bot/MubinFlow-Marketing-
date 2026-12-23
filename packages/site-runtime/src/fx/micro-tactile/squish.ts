// A switch that squashes under the finger and springs past its mark on
// release. It is a real switch (role, aria-checked, Space and Enter),
// so the squash is only paint. Under reduced motion nothing scales.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { COPY, type Lang } from "./copy";
import { announce, confirmEvent, isReduced, type Control } from "./live";
import { injectStyle } from "./style";

export const PRESSED = 0.84;

// Scale seconds after release: starts squashed, overshoots, settles at 1.
export function squishCurve(t: number): number {
  if (t <= 0) return PRESSED;
  return 1 - (1 - PRESSED) * Math.exp(-7 * t) * Math.cos(16 * t);
}

// What the thumb is drawn at, as a pair of scales (wide, tall).
export function squishScale(t: number, reduced: boolean): [number, number] {
  if (reduced) return [1, 1];
  const s = squishCurve(t);
  return [1 / s > 1.35 ? 1.35 : 1 / s, s];
}

export interface SquishOpts {
  label: string;
  on?: boolean;
  lang?: Lang;
  reduced?: boolean;
  onChange?: (on: boolean) => void;
}

export function mountSquish(host: HTMLElement, o: SquishOpts): Control {
  const doc = host.ownerDocument;
  injectStyle(doc);
  const copy = COPY[o.lang ?? "en"], reduced = o.reduced ?? isReduced();
  const b = doc.createElement("button");
  b.type = "button"; b.className = "mt-switch";
  b.setAttribute("role", "switch"); b.setAttribute("aria-label", o.label);
  const thumb = doc.createElement("span");
  thumb.className = "mt-thumb"; b.append(thumb); host.append(b);
  let on = o.on ?? false, raf = 0, pressed = false;
  const paint = (t: number) => {
    const [sx, sy] = squishScale(t, reduced);
    thumb.style.setProperty("--sx", String(sx));
    thumb.style.setProperty("--sy", String(sy));
  };
  const place = () => {
    b.setAttribute("aria-checked", String(on));
    const run = b.clientWidth - thumb.offsetWidth - 8;
    const dir = getComputedStyle(b).direction === "rtl" ? -1 : 1;
    thumb.style.setProperty("--tx", on ? `${run * dir}px` : "0px");
    b.dataset["state"] = on ? "on" : "off";
  };
  const spring = (t0: number) => {
    const t = (performance.now() - t0) / 1000;
    paint(t);
    if (t < 0.7) raf = nextFrame(() => spring(t0));
    else paint(99);
  };
  b.addEventListener("pointerdown", () => {
    pressed = true; stopFrame(raf); paint(0);
  });
  // Let go off the switch (no click follows): spring back, don't stay
  // squashed.
  const letGo = () => {
    if (reduced || !pressed) return;
    pressed = false;
    stopFrame(raf); spring(performance.now());
  };
  for (const t of ["pointercancel", "pointerleave"] as const)
    b.addEventListener(t, letGo);
  b.addEventListener("click", () => {
    pressed = false; on = !on; place();
    announce(on ? copy.switchOn : copy.switchOff, doc);
    o.onChange?.(on); confirmEvent(b, "switch");
    stopFrame(raf); const t0 = performance.now();
    if (!reduced) spring(t0);
  });
  place();
  return {
    el: b, state: () => b.dataset["state"] ?? "off",
    destroy() { stopFrame(raf); b.remove(); },
  };
}
