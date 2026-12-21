// Time of day: a few keyframed hours, blended between, so any hour
// 0..24 has a sun, a sky and a fog. Names map to one hour each.
import type { Lighting, TimeId } from "./types";

export const TIME_HOURS: Record<TimeId, number> = { dawn: 5.5,
  noon: 12, dusk: 18.5, night: 23 };

type Key = Omit<Lighting, "hour">;
const KEYS: [number, Key][] = [
  [0, key(-0.6, "#9fb4ff", 0.0, 0.05, "#05070f", "#0b1330", "#070b1a", 1)],
  [5.5, key(0.08, "#ffb37a", 1.1, 0.35, "#4a5f9a", "#ffb08a", "#caa090",
    0.15)],
  [12, key(0.85, "#fff4e0", 2.4, 0.6, "#2f6fd6", "#bcd8f5", "#b9d3ee",
    0)],
  [18.5, key(0.06, "#ff8c4a", 1.3, 0.35, "#3b4a8c", "#ff9a5a", "#c58a78",
    0.2)],
  [24, key(-0.6, "#9fb4ff", 0.0, 0.05, "#05070f", "#0b1330", "#070b1a", 1)],
];

function key(sunElevation: number, sunColour: string, sunIntensity: number,
  ambient: number, zenith: string, horizon: string, fog: string,
  stars: number): Key {
  return { sunElevation, sunAzimuth: 0, sunColour, sunIntensity, ambient,
    zenith, horizon, fog, stars, rim: 0, rimColour: "#ffffff" };
}

const hex = (c: string): number[] => [1, 3, 5].map(
  (i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number): string => "#" + hex(a)
  .map((v, i) => Math.round(v + (hex(b)[i]! - v) * t)
    .toString(16).padStart(2, "0")).join("");
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** An hour as a number: names resolve, others wrap into 0..24. */
export function hourOf(time: TimeId | number | undefined): number {
  if (time === undefined) return TIME_HOURS.noon;
  if (typeof time === "string") return TIME_HOURS[time];
  if (!Number.isFinite(time)) throw new Error(`bad hour: ${time}`);
  return ((time % 24) + 24) % 24;
}

export function lightingAt(time: TimeId | number | undefined): Lighting {
  const hour = hourOf(time);
  let i = 0;
  while (i < KEYS.length - 2 && hour >= KEYS[i + 1]![0]) i++;
  const [h0, a] = KEYS[i]!;
  const [h1, b] = KEYS[i + 1]!;
  const t = (hour - h0) / (h1 - h0);
  // The sun walks an arc: east at dawn, high at noon, west at dusk.
  const arc = (hour - 6) / 12 * Math.PI;
  return { hour, sunElevation: lerp(a.sunElevation, b.sunElevation, t),
    sunAzimuth: Math.cos(arc) * 1.2,
    sunColour: mix(a.sunColour, b.sunColour, t),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, t),
    ambient: lerp(a.ambient, b.ambient, t),
    zenith: mix(a.zenith, b.zenith, t), horizon: mix(a.horizon, b.horizon, t),
    fog: mix(a.fog, b.fog, t), stars: lerp(a.stars, b.stars, t),
    rim: 0, rimColour: "#ffffff" };
}

export const isNight = (l: Lighting): boolean => l.sunElevation < 0;
