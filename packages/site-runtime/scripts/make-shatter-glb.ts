// Fractures a made solid offline with asset-pipe and returns the
// shard glb the shatter block plays. No outside model, no model step.
import {
  boxSolid, fracture, fractureGlb, prismSolid, type Fracture,
} from "../../asset-pipe/src/fracture";

export interface ShatterGlbOptions {
  shape?: "prism" | "box"; count?: number; seed?: number;
}
export interface Made { glb: Uint8Array; fracture: Fracture }

export async function makeShatterGlb(o: ShatterGlbOptions = {}):
  Promise<Made> {
  const solid = o.shape === "box" ? boxSolid(2, 2.4, 1.4) :
    prismSolid(6, 1.1, 1.8);
  const fr = fracture(solid, { count: o.count ?? 40, seed: o.seed ?? 11 });
  return { glb: await fractureGlb(fr), fracture: fr };
}
