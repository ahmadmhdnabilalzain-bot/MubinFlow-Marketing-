import type { Anim, Ease } from "../runtime";
import { directionOf, esc, type Direction } from "../tokens";

export type Common = {
  dir?: Direction;
  duration?: number;
  /** A local picture used as the background plate. */
  image?: string;
};

export function dirFor(opts: Common, ...texts: string[]): Direction {
  return opts.dir ?? directionOf(texts.join(" "));
}

export function words(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

/** Fade in at `at`, fade out ending at `end`. */
export function inOut(
  sel: string,
  at: number,
  end: number,
  rise = 0,
  ease: Ease = "out",
): Anim[] {
  return [
    {
      sel,
      start: at,
      dur: 0.45,
      from: { opacity: 0, y: rise },
      to: { opacity: 1, y: 0 },
      ease,
    },
    {
      sel,
      start: end - 0.3,
      dur: 0.3,
      from: { opacity: 1 },
      to: { opacity: 0 },
      ease: "linear",
    },
  ];
}

export const text = (s: string): string =>
  `<span dir="auto" style="unicode-bidi:plaintext">${esc(s)}</span>`;

export function clampDuration(d: number | undefined, fallback: number) {
  const v = d ?? fallback;
  if (!(v > 0.5 && v <= 60)) {
    throw new RangeError("duration must be over 0.5 and at most 60 seconds");
  }
  return v;
}
