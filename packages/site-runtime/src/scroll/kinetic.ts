// Kinetic type: a variable font's weight (and width, for Latin) follows
// scroll, as a wave across the words or as one smooth swell. One font
// file serves every weight, so it costs no extra requests. Under
// reduced motion the heavy state is shown still.
import type { Env } from "../capabilities";
import { onScrollFrame } from "./frame";
import { chooseForm, type Block } from "./form";
import { crossProgress, fontVariation, lerp, waveWeights } from "./math";
import { allowedAxes, splitSafe } from "./split";

export interface KineticOptions {
  mode?: "wave" | "swell";
  weight?: [number, number];
  width?: [number, number];
}

export function mountKinetic(el: HTMLElement, env: Env,
  o: KineticOptions = {}): Block {
  const win = el.ownerDocument.defaultView!;
  const form = chooseForm(env);
  const [lo, hi] = o.weight ?? [300, 800];
  const split = splitSafe(el, "words");
  const set = (part: HTMLElement, wght: number, p: number) => {
    const axes = allowedAxes(split.cursive, { wght, ...(o.width &&
      { wdth: Math.round(lerp(o.width[0], o.width[1], p)) }) });
    part.style.fontVariationSettings = fontVariation(axes);
  };
  if (form === "still") {
    split.parts.forEach((x) => set(x, hi, 1));
    return { form, dispose: split.revert };
  }
  const wave = (o.mode ?? "wave") === "wave" && form === "full";
  const stop = onScrollFrame(win, () => {
    const r = el.getBoundingClientRect();
    const p = crossProgress(r.top, r.height, win.innerHeight);
    const swell = Math.round(lerp(lo, hi, Math.sin(p * Math.PI)));
    const ws = wave ? waveWeights(split.parts.length, p, lo, hi) : [];
    split.parts.forEach((x, i) => set(x, wave ? ws[i]! : swell, p));
  });
  return { form, dispose: () => { stop(); split.revert(); } };
}
