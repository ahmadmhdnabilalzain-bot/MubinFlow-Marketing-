// Point sets for the particle field, built from a seed.
import { rng, type Vec3 } from "./math";

export type ShapeName = "sphere" | "ring" | "cube" | "helix";

export function scatter(count: number, spread: number,
  seed = 1): Float32Array {
  const r = rng(seed), out = new Float32Array(count * 3);
  for (let i = 0; i < out.length; i++) out[i] = (r() - 0.5) * spread;
  return out;
}

function onSphere(r: () => number, radius: number): Vec3 {
  const z = r() * 2 - 1, a = r() * Math.PI * 2;
  const s = Math.sqrt(1 - z * z);
  return [radius * s * Math.cos(a), radius * s * Math.sin(a), radius * z];
}

function one(name: ShapeName, i: number, n: number,
  r: () => number, size: number): Vec3 {
  if (name === "sphere") return onSphere(r, size);
  if (name === "ring") {
    const a = r() * Math.PI * 2, w = (r() - 0.5) * size * 0.2;
    return [(size + w) * Math.cos(a), (size + w) * Math.sin(a),
      (r() - 0.5) * size * 0.1];
  }
  if (name === "helix") {
    const t = (i / n) * Math.PI * 8;
    return [size * 0.5 * Math.cos(t), (i / n - 0.5) * size * 2,
      size * 0.5 * Math.sin(t)];
  }
  const face = Math.floor(r() * 6), u = (r() - 0.5) * 2 * size * 0.7,
    v = (r() - 0.5) * 2 * size * 0.7, s = (face % 2 ? 1 : -1) * size * 0.7;
  const k = Math.floor(face / 2);
  return k === 0 ? [s, u, v] : k === 1 ? [u, s, v] : [u, v, s];
}

export function shapePoints(name: ShapeName, count: number, size = 1,
  seed = 7): Float32Array {
  const r = rng(seed), out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) out.set(one(name, i, count, r, size), i * 3);
  return out;
}
