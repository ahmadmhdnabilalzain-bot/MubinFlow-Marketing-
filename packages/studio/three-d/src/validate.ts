// Validation that refuses with reasons a writer can act on.
import { pathRefusals } from "./camera-path";
import { shotSchema, type Shot } from "./schema";

export class ShotRefused extends Error {
  constructor(public reasons: string[]) {
    super("shot refused:\n- " + reasons.join("\n- "));
  }
}

type V3 = [number, number, number];
const path = (p: PropertyKey[]) => p.map(String).join(".") || "(shot)";

/** Every texture or panel picture a shot names, wherever it stands. */
function namedFiles(v: unknown, at: string): [string, string][] {
  if (!v || typeof v !== "object") return [];
  return Object.entries(v).flatMap(([k, x]): [string, string][] =>
    (k === "texture" || k === "image") && typeof x === "string"
      ? [[`${at}${k}`, x]] : namedFiles(x, `${at}${k}.`));
}

/** A relative name with no way out of the folder and no address. */
const outside = (file: string): boolean =>
  /^([a-z][a-z0-9+.-]*:|[\\/])/i.test(file)
  || file.split(/[\\/]/).includes("..");

function semantic(s: Shot): string[] {
  const out: string[] = namedFiles(s, "").filter(([, f]) => outside(f))
    .map(([where]) => `${where}: name a file inside the texture folder`);
  const ids = new Set<string>();
  for (const o of s.objects) {
    if (ids.has(o.id)) out.push(`objects: id "${o.id}" is used twice`);
    ids.add(o.id);
    if (o.pour) {
      if (o.physics.mode !== "dynamic") {
        out.push(`objects.${o.id}: pour needs physics mode dynamic`);
      }
      if (o.scatter) out.push(`objects.${o.id}: pour and scatter together`);
    } else if (o.count > 1 && !o.scatter) {
      out.push(`objects.${o.id}: count ${o.count} needs a scatter box`);
    }
    if (o.count === 1 && !o.scatter && !o.position && !o.pour) {
      out.push(`objects.${o.id}: give a position or a scatter box`);
    }
    if (o.physics.mode === "dynamic" && !s.surface) {
      out.push(`objects.${o.id}: dynamic objects need a surface`);
    }
  }
  if (!s.lights.length && !s.lighting) {
    out.push("lights: give at least one light or a lighting rig");
  }
  const named = (id: string, where: string) => {
    if (!ids.has(id)) out.push(`${where}: no object "${id}"`);
  };
  s.camera.frame?.subjects.forEach((id) => named(id, "camera.frame"));
  s.camera.focusPull?.keys.forEach((k) => {
    if (typeof k.focus === "string") named(k.focus, "camera.focusPull");
  });
  const cp = s.camera.path;
  if (cp) {
    for (const k of ["push", "orbit", "frame"] as const) {
      if (s.camera[k]) {
        out.push(`camera: path and ${k} both move the camera; use one`);
      }
    }
    const point = (l: V3 | string | undefined): V3 | undefined => {
      if (l === undefined) return s.camera.lookAt;
      if (typeof l !== "string") return l;
      const o = s.objects.find((x) => x.id === l);
      return o ? (o.position ?? o.scatter?.center ?? [0, 0, 0]) : undefined;
    };
    out.push(...pathRefusals(cp.keys, s.canvas.seconds, ids, point));
  }
  const keys = s.camera.focusPull?.keys.map((k) => k.at) ?? [];
  if (keys.some((v, i) => i > 0 && v <= keys[i - 1]!)) {
    out.push("camera.focusPull: key times must increase");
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
