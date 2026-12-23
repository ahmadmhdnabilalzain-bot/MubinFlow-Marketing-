// Material finishes: six surfaces for the hero pieces. Each is a set
// of physical-material numbers, so a world can be matte clay, satin,
// lacquer, chrome, frosted glass or brushed metal without new code.
import type * as ThreeNs from "three";
import type { FinishId, Three } from "./types";

export interface FinishSpec {
  roughness: number;
  metalness: number;
  clearcoat: number;
  transmission: number;
  /** How hard the world's reflections show on it. */
  reflect: number;
}

export const FINISHES: Record<FinishId, FinishSpec> = {
  matte: { roughness: 0.95, metalness: 0, clearcoat: 0, transmission: 0,
    reflect: 0.2 },
  satin: { roughness: 0.45, metalness: 0.1, clearcoat: 0.2,
    transmission: 0, reflect: 0.7 },
  gloss: { roughness: 0.12, metalness: 0, clearcoat: 1, transmission: 0,
    reflect: 1.1 },
  chrome: { roughness: 0.05, metalness: 1, clearcoat: 0, transmission: 0,
    reflect: 1.6 },
  frosted: { roughness: 0.35, metalness: 0, clearcoat: 0.3,
    transmission: 0.85, reflect: 0.9 },
  brushed: { roughness: 0.38, metalness: 0.9, clearcoat: 0, transmission: 0,
    reflect: 1.2 },
};

export const finishOf = (id: FinishId | undefined): FinishSpec => {
  const f = FINISHES[id ?? "satin"];
  if (!f) throw new Error(`unknown finish: ${id}`);
  return f;
};

/** True when the finish needs a world to reflect (an environment map). */
export const reflective = (id: FinishId | undefined): boolean =>
  finishOf(id).reflect > 0.8;

export function finishMaterial(T: Three, id: FinishId | undefined,
  colour: string): ThreeNs.MeshPhysicalMaterial {
  const f = finishOf(id);
  return new T.MeshPhysicalMaterial({ color: colour, roughness: f.roughness,
    metalness: f.metalness, clearcoat: f.clearcoat,
    transmission: f.transmission, thickness: f.transmission ? 0.6 : 0,
    envMapIntensity: f.reflect, transparent: f.transmission > 0 });
}
