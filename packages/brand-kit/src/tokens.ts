// W3C design tokens (the Design Tokens Community Group format) from
// a ramp, and from what the capture tool read off a client's page.
// Dark values sit under $extensions, as the format has no modes yet.
import { darkCounterpart, type Step } from "./oklch";

export type Token = { $value: unknown; $type: string;
  $description?: string; $extensions?: Record<string, unknown> };
export type Group = { [k: string]: Token | Group };

export const token = (value: unknown, type: string,
  extra: Partial<Token> = {}): Token => ({ $value: value, $type: type,
  ...extra });

/** A colour group: light values, with each dark counterpart beside. */
export function colourGroup(r: Step[]): Group {
  const dark = darkCounterpart(r);
  const g: Group = {};
  r.forEach((s, i) => {
    g[s.name] = token(s.hex, "color", { $extensions: {
      "mubinflow.dark": dark[i]!.hex,
      "mubinflow.oklch": { l: round(s.l), c: round(s.c), h: round(s.h) },
    } });
  });
  return g;
}

export const round = (n: number, d = 4): number => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export const px = (n: number): string => `${n}px`;
