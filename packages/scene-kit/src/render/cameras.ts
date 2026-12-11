// Camera poses: turntable orbits, spirals, packshot angles.
import type { PackshotPreset, PoseSpec, ViewSpec } from "./spec";
import { add, rad, rv, type V3 } from "./vec";

export interface Subject { center: V3; radius: number }

export const PACKSHOT_ORDER: PackshotPreset[] = ["front", "three_quarter",
  "left", "right", "back", "top", "low_angle", "detail"];

// [azimuth deg (0 = looking from -y), elevation deg, distance factor]
const ANGLES: Record<PackshotPreset, [number, number, number]> = {
  front: [0, 8, 1], back: [180, 8, 1], left: [-90, 8, 1],
  right: [90, 8, 1], top: [0, 80, 1], three_quarter: [35, 22, 1],
  low_angle: [20, -6, 1], detail: [28, 14, 0.55],
};

function onSphere(s: Subject, az: number, el: number, dist: number):
  V3 {
  const a = rad(az), e = rad(el);
  return rv(add(s.center, [dist * Math.sin(a) * Math.cos(e),
    -dist * Math.cos(a) * Math.cos(e), dist * Math.sin(e)]));
}

/** Distance at which a sphere of radius r fills the frame, times fit. */
export function fitDistance(radius: number, fovDeg: number, fit: number):
  number {
  return (radius / Math.sin(rad(fovDeg) / 2)) * fit;
}

export function expandViews(views: ViewSpec[], s: Subject, fovDeg: number,
  fit: number): PoseSpec[] {
  const base = fitDistance(s.radius, fovDeg, fit);
  const out: PoseSpec[] = [];
  for (const v of views) {
    if (v.type === "pose") out.push(v.pose);
    else if (v.type === "orbit") {
      const d = v.radius ?? base;
      for (let i = 0; i < v.count; i++) {
        const az = (v.startDeg ?? 0) + (360 * i) / v.count;
        out.push({ position: onSphere(s, az, v.elevationDeg, d),
          lookAt: s.center, label: `${v.label ?? "orbit"}-${i + 1}` });
      }
    } else if (v.type === "spiral") {
      const d = v.radius ?? base;
      for (let i = 0; i < v.count; i++) {
        const t = v.count === 1 ? 0 : i / (v.count - 1);
        out.push({ position: onSphere(s, 360 * v.turns * t,
          v.fromDeg + (v.toDeg - v.fromDeg) * t, d), lookAt: s.center,
        label: `spiral-${i + 1}` });
      }
    } else if (v.type === "random") {
      out.push(...randomViews(v, s, base));
    } else {
      for (const p of v.preset ?? PACKSHOT_ORDER) {
        const [az, el, k] = ANGLES[p];
        out.push({ position: onSphere(s, az, el, base * k),
          lookAt: s.center, label: p });
      }
    }
  }
  return out;
}

/** Small seeded generator, so random views repeat exactly. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomViews(v: Extract<ViewSpec, { type: "random" }>, s: Subject,
  base: number): PoseSpec[] {
  const rnd = seeded(v.seed);
  const [e0, e1] = v.elevationDeg, [d0, d1] = v.distance ?? [0.9, 1.3];
  return Array.from({ length: v.count }, (_, i) => ({
    position: onSphere(s, rnd() * 360, e0 + (e1 - e0) * rnd(),
      base * (d0 + (d1 - d0) * rnd())),
    lookAt: s.center, label: `random-${i + 1}` }));
}
