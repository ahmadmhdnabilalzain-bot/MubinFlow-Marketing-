// Checks a scene spec and says every problem at once.
import { buildProduct } from "./product";
import { SpecError, type ObjectSpec, type SceneSpec } from "./spec";

const HEX = /^#[0-9a-fA-F]{6}$/;
const MODEL = /\.(glb|gltf|obj|stl|ply)$/i;
const MAX_SIDE = 3840; // no 4K and above unless asked (LEDGER 4dc)

function checkObject(o: ObjectSpec, seen: Set<string>): string[] {
  const p: string[] = [];
  if (!o.id) p.push("an object has no id");
  if (seen.has(o.id)) p.push(`object id ${o.id} is used twice`);
  seen.add(o.id);
  if ((o.model ? 1 : 0) + (o.product ? 1 : 0) !== 1) {
    p.push(`object ${o.id}: set exactly one of model or product`);
  }
  if (o.model && !MODEL.test(o.model)) {
    p.push(`object ${o.id}: model must be glb, gltf, obj, stl or ply`);
  }
  if (o.material && !HEX.test(o.material.color)) {
    p.push(`object ${o.id}: material colour must be #rrggbb`);
  }
  if (o.product) {
    try { buildProduct(o.product); } catch (e) {
      if (e instanceof SpecError) p.push(...e.problems.map(
        (x) => `object ${o.id}: ${x}`));
      else throw e;
    }
  }
  return p;
}

export function validateScene(spec: SceneSpec): SceneSpec {
  const p: string[] = [];
  if (spec.version !== 1) p.push("version must be 1");
  const { width: w, height: h } = spec.canvas ?? { width: 0, height: 0 };
  if (!(w > 0 && h > 0)) p.push("canvas needs a width and a height");
  if (w >= MAX_SIDE || h >= MAX_SIDE) {
    p.push("canvas is 4K or larger: not allowed unless asked");
  }
  if (!spec.objects?.length) p.push("the scene has no objects");
  const seen = new Set<string>();
  for (const o of spec.objects ?? []) p.push(...checkObject(o, seen));
  if (!spec.camera?.views?.length) p.push("the camera has no views");
  const fov = spec.camera?.fovDeg ?? 35;
  if (!(fov > 5 && fov < 120)) p.push("fovDeg must be between 5 and 120");
  if (p.length) throw new SpecError(p);
  return spec;
}
