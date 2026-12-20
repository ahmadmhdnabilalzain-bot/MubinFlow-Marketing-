// Twenty named presets: ten families, each as an "in" and an "out".
// An out is its in run backwards (from and to swapped), so a line
// that arrives by a family leaves by the same one.
import type { Ease, Frame, Order, Preset, Props, Slot } from "./types";

interface Family {
  id: string;
  label: string;
  ease: Ease;
  dur: number;
  each: number;
  order?: Order;
  /** What the unit looks like before it arrives. */
  hidden: (s: Slot) => Props;
}

const FAMILIES: Family[] = [
  { id: "rise", label: "Rise", ease: "expo", dur: 0.6, each: 0.04,
    hidden: () => ({ opacity: 0, y: 0.6 }) },
  { id: "drop", label: "Drop", ease: "out", dur: 0.55, each: 0.045,
    hidden: () => ({ opacity: 0, y: -0.7 }) },
  { id: "fade", label: "Fade", ease: "smooth", dur: 0.5, each: 0.05,
    hidden: () => ({ opacity: 0 }) },
  { id: "blur", label: "Blur", ease: "out", dur: 0.7, each: 0.05,
    hidden: () => ({ opacity: 0, blur: 0.3 }) },
  { id: "pop", label: "Pop", ease: "back", dur: 0.5, each: 0.04,
    hidden: () => ({ opacity: 0, scale: 0.2 }) },
  { id: "spin", label: "Spin", ease: "expo", dur: 0.7, each: 0.05,
    hidden: (s) => ({ opacity: 0, rotate: s.i % 2 ? -80 : 80, scale: 0.6 }) },
  { id: "slide", label: "Slide", ease: "expo", dur: 0.6, each: 0.04,
    hidden: (s) => ({ opacity: 0, x: -s.sign * 0.8 }) },
  { id: "wave", label: "Wave", ease: "out", dur: 0.7, each: 0.05,
    hidden: (s) => ({ opacity: 0, y: 0.7 * Math.sin(s.i * 0.9 + 0.6) }) },
  { id: "zoom", label: "Zoom", ease: "out", dur: 0.7, each: 0.05,
    order: "centre",
    hidden: () => ({ opacity: 0, scale: 2.2, blur: 0.15 }) },
  { id: "wipe", label: "Wipe", ease: "inOut", dur: 0.5, each: 0.05,
    hidden: () => ({ wipe: 0 }) },
];

function build(f: Family, kind: "in" | "out"): Preset {
  return {
    id: `${f.id}-${kind}`, family: f.id, kind, ease: f.ease, dur: f.dur,
    each: f.each, order: f.order ?? "first",
    label: `${f.label} ${kind}`,
    frame: (s: Slot): Frame => kind === "in"
      ? { from: f.hidden(s), to: {} }
      : { from: {}, to: f.hidden(s) },
  };
}

export const PRESETS: readonly Preset[] = FAMILIES.flatMap((f) =>
  [build(f, "in"), build(f, "out")]);

export const PRESET_IDS: readonly string[] = PRESETS.map((p) => p.id);

export function preset(id: string): Preset {
  const p = PRESETS.find((x) => x.id === id);
  if (!p) throw new RangeError(`no text preset called "${id}"`);
  return p;
}
