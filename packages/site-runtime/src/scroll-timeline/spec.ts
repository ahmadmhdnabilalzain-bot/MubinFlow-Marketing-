// Pure rules for the scroll-timeline blocks: no DOM, so tests prove
// each one. A "look" is a set of CSS properties; a scrub runs from one
// look to another as the reader scrolls.
import { clamp } from "../scroll/math";

export type Look = Record<string, string | number>;
export type Mode = "native" | "motion" | "still";
export type Span = readonly [number, number];

export interface Support { native: boolean; force?: "native" | "motion" }

// Native timelines when the browser has them, Motion when it does not.
export function chooseMode(still: boolean, s: Support): Mode {
  if (still) return "still";
  if (s.force) return s.force;
  return s.native ? "native" : "motion";
}

const prop = (k: string): string =>
  k.startsWith("--") ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const decl = (look: Look): string =>
  Object.entries(look).map(([k, v]) => `${prop(k)}:${v}`).join(";");

export const keyframesCss = (name: string, from: Look, to: Look): string =>
  `@keyframes ${name}{from{${decl(from)}}to{${decl(to)}}}`;

// A span of 0..1 inside a named range, as animation-range text.
export function rangeCss(range: string, span: Span): string {
  const [a, b] = [clamp(span[0]), clamp(span[1])];
  return `${range} ${+(a * 100).toFixed(2)}% ` +
    `${range} ${+(Math.max(a, b) * 100).toFixed(2)}%`;
}

// Where a scroll fraction sits inside a span: 0 before, 1 after.
export const spanT = (p: number, span: Span): number =>
  span[1] <= span[0] ? (p >= span[1] ? 1 : 0)
    : clamp((p - span[0]) / (span[1] - span[0]));

// Matching two-stop lists, for Motion: the same props in both looks.
export function pairs(from: Look, to: Look): Record<string, [string | number,
  string | number]> {
  const out: Record<string, [string | number, string | number]> = {};
  for (const k of Object.keys(to)) out[k] = [from[k] ?? to[k]!, to[k]!];
  return out;
}

// The progress property the pin publishes for CSS to read.
export const PIN_PROPERTY =
  "@property --pin{syntax:'<number>';inherits:true;initial-value:0}";

export const pinKeyframes = (name: string): string =>
  `@keyframes ${name}{from{--pin:0}to{--pin:1}}`;

// Viewport heights a pinned story lasts: shorter on a phone, one when
// still (nothing is pinned, the content just flows).
export const storyLength = (mode: Mode, phone: boolean, want: number):
  number => mode === "still" ? 1 : phone ? Math.min(want, 1.6) : want;
