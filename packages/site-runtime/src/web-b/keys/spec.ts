// Pure rules for a keyframe group: many tracks, each with three or
// more stops, all read against one scroll timeline. Named anchors are
// shared, so moving "reveal" moves it for every element at once. No
// DOM here, so tests prove each rule.
import type { Look } from "../../scroll-timeline/spec";

export type { Look } from "../../scroll-timeline/spec";
export type Anchors = Record<string, number>;
/** A stop sits at a number 0..1 or at a named anchor. */
export interface Stop { at: number | string; look: Look }
export interface Track<T = string> { target: T; stops: Stop[] }
export interface KeysSpec<T = string> {
  tracks: Track<T>[];
  anchors?: Anchors;
}
export interface Key { at: number; look: Look }
export interface Resolved<T = string> { target: T; keys: Key[] }

export const MIN_STOPS = 3;
export const MIN_TRACKS = 2;

export type Check<T = string> =
  | { ok: true; tracks: Resolved<T>[] }
  | { ok: false; reason: string };

const fail = (reason: string): { ok: false; reason: string } =>
  ({ ok: false, reason });
const inUnit = (n: number): boolean => Number.isFinite(n) && n >= 0 && n <= 1;

function place(at: number | string, anchors: Anchors): number | string {
  if (typeof at === "number") {
    return inUnit(at) ? at : `stop ${at} is outside 0..1`;
  }
  const v = anchors[at];
  if (v === undefined) return `anchor "${at}" is not defined`;
  return inUnit(v) ? v : `anchor "${at}" is outside 0..1`;
}

function resolveTrack<T>(t: Track<T>, i: number, anchors: Anchors):
  Resolved<T> | string {
  if (t.stops.length < MIN_STOPS) {
    return `track ${i} has ${t.stops.length} stops, needs ${MIN_STOPS} or more`;
  }
  const keys: Key[] = [];
  for (const s of t.stops) {
    const at = place(s.at, anchors);
    if (typeof at === "string") return `track ${i}: ${at}`;
    const prev = keys[keys.length - 1];
    if (prev && at <= prev.at) {
      return `track ${i}: stops must rise, ${at} follows ${prev.at}`;
    }
    keys.push({ at, look: s.look });
  }
  return { target: t.target, keys };
}

// Checks a group and fixes every stop to a number. A refusal says why.
export function resolveKeys<T>(spec: KeysSpec<T>): Check<T> {
  if (spec.tracks.length < MIN_TRACKS) {
    return fail(`a group needs ${MIN_TRACKS} tracks or more, got ` +
      `${spec.tracks.length}`);
  }
  const anchors = spec.anchors ?? {};
  const out: Resolved<T>[] = [];
  for (const [i, t] of spec.tracks.entries()) {
    const r = resolveTrack(t, i, anchors);
    if (typeof r === "string") return fail(r);
    out.push(r);
  }
  return { ok: true, tracks: out };
}

// Every stop names the same properties: a property a stop leaves out
// keeps the last value given (or the first one given, before it).
export function fillKeys(keys: Key[]): Key[] {
  const names = [...new Set(keys.flatMap((k) => Object.keys(k.look)))];
  const first: Look = {};
  for (const n of names) {
    first[n] = keys.find((k) => n in k.look)!.look[n]!;
  }
  let held: Look = first;
  return keys.map((k) => {
    held = { ...held, ...k.look };
    return { at: k.at, look: { ...held } };
  });
}

const prop = (k: string): string =>
  k.startsWith("--") ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const decl = (look: Look): string =>
  Object.entries(look).map(([k, v]) => `${prop(k)}:${v}`).join(";");
const pct = (at: number): string => `${+(at * 100).toFixed(3)}%`;

// Keyframes with a percentage per stop. All tracks share one timeline,
// so a stop's percentage is the same anchor for every element. The
// ends are held (0% and 100% are written), so a track that starts at
// 0.25 does not fall back to the element's own style before it.
export function stopsCss(name: string, keys: Key[]): string {
  return `@keyframes ${name}{` + fillKeys(padded(keys))
    .map((k) => `${pct(k.at)}{${decl(k.look)}}`).join("") + "}";
}

// The values for Motion: one list per property, with the stop times.
export interface Lanes {
  values: Record<string, (string | number)[]>;
  times: number[];
}
export function lanes(keys: Key[]): Lanes {
  const f = fillKeys(keys);
  const values: Lanes["values"] = {};
  for (const n of Object.keys(f[0]!.look)) {
    values[n] = f.map((k) => k.look[n]!);
  }
  return { values, times: f.map((k) => k.at) };
}

// Motion needs times from 0 to 1: add a held stop at each end.
export function padded(keys: Key[]): Key[] {
  const out = keys.slice();
  const a = out[0]!, z = out[out.length - 1]!;
  if (a.at > 0) out.unshift({ at: 0, look: a.look });
  if (z.at < 1) out.push({ at: 1, look: z.look });
  return out;
}

// The look at the last stop of a track: what reduced motion shows.
export const lastLook = (keys: Key[]): Look =>
  fillKeys(keys)[keys.length - 1]!.look;
