// The keyframe timeline and the motion presets. A timeline runs from
// 1 to 30 seconds; a key holds any of the animatable controls. A
// preset is a timeline written for you. Sampling is pure, so a video
// frame, a preview and the HTML embed all read the same numbers.
import { MARKETING_CONTROLS, type MarketingSettings } from "./controls";

export const MARKETING_ANIMATED = ["tilt", "turn", "lean", "x", "y",
  "zoom", "perspective", "lensBlur", "lightAngle"] as const;
export type MarketingAnimated = typeof MARKETING_ANIMATED[number];

export type MarketingKey = {
  /** Seconds from the start. */
  t: number;
  values: Partial<Record<MarketingAnimated, number>>;
  /** How the move from the key before it runs. */
  ease?: "linear" | "in" | "out" | "inout";
};

export type MarketingTimeline = {
  seconds: number;
  keys: MarketingKey[];
  /** The last key meets the first, so the clip repeats cleanly. */
  loop: boolean;
};

const EASE = {
  linear: (u: number) => u,
  in: (u: number) => u * u * u,
  out: (u: number) => 1 - (1 - u) ** 3,
  inout: (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
};

export function marketingTimeline(t: MarketingTimeline): MarketingTimeline {
  if (!(t.seconds >= 1 && t.seconds <= 30)) {
    throw new Error("mockup-studio: a timeline runs 1 to 30 seconds");
  }
  if (t.keys.length < 2) throw new Error("mockup-studio: two keys at least");
  const keys = [...t.keys].sort((a, b) => a.t - b.t);
  for (const k of keys) {
    if (k.t < 0 || k.t > t.seconds) {
      throw new Error(`mockup-studio: a key at ${k.t} s is off the timeline`);
    }
  }
  return { ...t, keys };
}

function at(keys: MarketingKey[], name: MarketingAnimated, t: number,
  base: number): number {
  const has = keys.filter((k) => k.values[name] !== undefined);
  if (has.length === 0) return base;
  const next = has.findIndex((k) => k.t >= t);
  if (next === 0) return has[0]!.values[name]!;
  if (next === -1) return has[has.length - 1]!.values[name]!;
  const a = has[next - 1]!, b = has[next]!;
  const u = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t);
  const e = EASE[b.ease ?? "inout"](u);
  return a.values[name]! + (b.values[name]! - a.values[name]!) * e;
}

/** The settings at second `t`, over `base` for what no key holds. */
export function marketingSample(line: MarketingTimeline,
  base: MarketingSettings, t: number): MarketingSettings {
  const out = { ...base };
  const time = line.loop ? t % line.seconds : Math.min(t, line.seconds);
  for (const name of MARKETING_ANIMATED) {
    const c = MARKETING_CONTROLS.find((x) => x.key === name);
    const v = at(line.keys, name, time, Number(base[name]));
    out[name] = c && c.type === "range"
      ? Math.min(c.max, Math.max(c.min, v)) : v;
  }
  return out;
}

export type MarketingMotion = "orbit" | "drift" | "reveal" | "tilt-sweep"
  | "push-in" | "float";
export const MARKETING_MOTIONS: readonly MarketingMotion[] = ["orbit",
  "drift", "reveal", "tilt-sweep", "push-in", "float"];

const K = (t: number, values: MarketingKey["values"],
  ease: MarketingKey["ease"] = "inout"): MarketingKey => (
  { t, values, ease });

/** A motion preset as a timeline around the pose `base`. */
export function marketingMotion(name: MarketingMotion, base:
  MarketingSettings, seconds = 6): MarketingTimeline {
  const b = (k: MarketingAnimated) => Number(base[k]);
  const s = seconds, h = s / 2;
  const table: Record<MarketingMotion, MarketingKey[]> = {
    orbit: [K(0, { turn: b("turn") - 40 }, "linear"),
      K(s, { turn: b("turn") + 40 }, "linear")],
    drift: [K(0, { x: b("x") - 0.08, turn: b("turn") - 8 }),
      K(s, { x: b("x") + 0.08, turn: b("turn") + 8 })],
    reveal: [K(0, { zoom: b("zoom") * 0.7, tilt: b("tilt") - 24,
      lensBlur: 40 }), K(s, { zoom: b("zoom"), tilt: b("tilt"),
      lensBlur: 0 }, "out")],
    "tilt-sweep": [K(0, { tilt: b("tilt") - 18 }),
      K(h, { tilt: b("tilt") + 18 }), K(s, { tilt: b("tilt") - 18 })],
    "push-in": [K(0, { zoom: b("zoom") * 0.8 }),
      K(s, { zoom: b("zoom") * 1.25 }, "out")],
    float: [K(0, { y: b("y") - 0.03, lean: b("lean") - 3 }),
      K(h, { y: b("y") + 0.03, lean: b("lean") + 3 }),
      K(s, { y: b("y") - 0.03, lean: b("lean") - 3 })],
  };
  const loops = name === "orbit" || name === "float"
    || name === "tilt-sweep";
  return marketingTimeline({ seconds: s, keys: table[name],
    loop: loops && name !== "orbit" });
}

/** A video's frame times: `fps` is 30 or 60, 3 to 15 seconds. */
export function marketingFrameTimes(seconds: number, fps: number):
  number[] {
  if (fps !== 30 && fps !== 60) throw new Error("mockup-studio: 30 or 60 fps");
  if (!(seconds >= 3 && seconds <= 15)) {
    throw new Error("mockup-studio: a video runs 3 to 15 seconds");
  }
  return Array.from({ length: Math.round(seconds * fps) },
    (_, i) => i / fps);
}
