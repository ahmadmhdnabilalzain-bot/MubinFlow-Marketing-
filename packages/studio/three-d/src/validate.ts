// Validation that refuses with reasons a writer can act on.
import { shotSchema, type Shot } from "./schema";

export class ShotRefused extends Error {
  constructor(public reasons: string[]) {
    super("shot refused:\n- " + reasons.join("\n- "));
  }
}

const path = (p: PropertyKey[]) => p.map(String).join(".") || "(shot)";

function semantic(s: Shot): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const o of s.objects) {
    if (ids.has(o.id)) out.push(`objects: id "${o.id}" is used twice`);
    ids.add(o.id);
    if (o.count > 1 && !o.scatter) {
      out.push(`objects.${o.id}: count ${o.count} needs a scatter box`);
    }
    if (o.count === 1 && !o.scatter && !o.position) {
      out.push(`objects.${o.id}: give a position or a scatter box`);
    }
    if (o.physics.mode === "dynamic" && !s.surface) {
      out.push(`objects.${o.id}: dynamic objects need a surface`);
    }
  }
  if (s.canvas.width % 2 || s.canvas.height % 2) {
    out.push("canvas: width and height must be even for video encoding");
  }
  const c = s.camera;
  const same = c.position.every((v, i) => v === c.lookAt[i]);
  if (same) out.push("camera: position and lookAt are the same point");
  if (c.dof && c.dof.aperture > 20) {
    out.push("camera.dof.aperture is a lens radius in cm, e.g. 0.05");
  }
  if (s.render.shutter > 0 && s.render.motionBlurSamples < 2) {
    out.push("render: a shutter above 0 needs motionBlurSamples >= 2");
  }
  return out;
}

export function validateShot(input: unknown): Shot {
  const r = shotSchema.safeParse(input);
  if (!r.success) {
    throw new ShotRefused(r.error.issues.map(
      (i) => `${path(i.path)}: ${i.message}`));
  }
  const more = semantic(r.data);
  if (more.length) throw new ShotRefused(more);
  return r.data;
}
