// Small pieces every recipe uses: materials, a face that holds the
// design, and the surfaces a mockup stands on.
import type { MarketingFamily, MarketingGroup, MarketingMaterial,
  MarketingModel, MarketingMood, MarketingPart } from "../types";

export const mat = (colour: string, rough = 0.5, metal = 0,
  more: Partial<MarketingMaterial> = {}): MarketingMaterial => (
  { colour, rough, metal, ...more });

export const GLASS = mat("#0b0d12", 0.04, 0, { clearcoat: 1 });
export const ALU = mat("#c9ccd1", 0.32, 1);
export const TITAN = mat("#8e8a84", 0.38, 1);
export const BLACK = mat("#111214", 0.5, 0.2);
export const CARD = mat("#f4f2ec", 0.55, 0, { clearcoat: 0.25 });
export const PAPER = mat("#efe9dc", 0.85, 0);
export const KRAFT = mat("#b98f5e", 0.9, 0);
export const FOIL = mat("#d9d6cf", 0.28, 0.9);

/** The face that holds the design. */
export function face(id: string, w: number, h: number, at:
  [number, number, number], opt: {
  rot?: [number, number, number]; r?: number; screen?: boolean;
  rect?: [number, number, number, number]; empty?: string;
  material?: MarketingMaterial } = {}): MarketingPart {
  const p: MarketingPart = { id,
    shape: { kind: "plane", w, h, r: opt.r ?? 0 }, at,
    material: opt.material ?? (opt.screen ? GLASS : CARD),
    art: { empty: opt.empty ?? "#dcd8cf",
      ...(opt.rect ? { rect: opt.rect } : {}) } };
  if (opt.rot) p.rot = opt.rot;
  if (opt.screen) p.screen = true;
  return p;
}

export const box = (id: string, w: number, h: number, d: number, r: number,
  at: [number, number, number], m: MarketingMaterial,
  rot?: [number, number, number]): MarketingPart => ({ id,
  shape: { kind: "rbox", w, h, d, r }, at, material: m,
  ...(rot ? { rot } : {}) });

export const cyl = (id: string, r: number, h: number, at:
  [number, number, number], m: MarketingMaterial,
  rot?: [number, number, number], top?: number): MarketingPart => ({ id,
  shape: { kind: "cyl", r, h, ...(top !== undefined ? { top } : {}) },
  at, material: m, ...(rot ? { rot } : {}) });

/** A flat-ish stone for a device to lean on or rest by. */
export const rock = (at: [number, number, number], s = 1,
  colour = "#6f6a63"): MarketingPart => ({ id: "rock",
  shape: { kind: "sphere", r: 6 * s, sx: 1.25, sy: 0.55, sz: 0.95 }, at,
  material: mat(colour, 0.95, 0) });

export const slate = (at: [number, number, number], w = 40, d = 30):
  MarketingPart => ({ id: "slate",
  shape: { kind: "rbox", w, h: 1.4, d, r: 0.4 }, at: [at[0], at[1], at[2]],
  rot: [90, 0, 0], material: mat("#3a3d42", 0.8, 0.05) });

export const dune = (at: [number, number, number]): MarketingPart => ({
  id: "dune", shape: { kind: "sphere", r: 14, sx: 2.2,
    sy: 0.22, sz: 1.5 }, at, material: mat("#cfa66f", 0.98, 0) });

/** A model made from parts; the first pose in the list is the default. */
export function model(id: string, family: MarketingFamily, name: string,
  about: string, parts: MarketingPart[], o: { poses: string[];
    aspect: number; mood?: MarketingMood; floor?: boolean;
    groups?: Record<string, MarketingGroup> }): MarketingModel {
  return { id, family, name, about, parts, groups: o.groups ?? {},
    poses: o.poses,
    aspect: o.aspect, mood: o.mood ?? "studio", floor: o.floor ?? false };
}

/** The parts of one assembly, put in a named group. */
export const inGroup = (g: string, ps: MarketingPart[]): MarketingPart[] =>
  ps.map((p) => ({ ...p, group: g }));
