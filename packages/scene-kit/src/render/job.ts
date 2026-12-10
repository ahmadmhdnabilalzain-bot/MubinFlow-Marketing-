// Turns a scene spec into the job file the Blender script renders.
import { bounds, type Bounds, type Mesh } from "./mesh";
import { buildProduct } from "./product";
import { expandViews, type Subject } from "./cameras";
import type { LightSpec, ObjectSpec, PassName, PoseSpec, SceneSpec,
  Transform } from "./spec";
import { validateScene } from "./validate";
import { add, len, rad, rv, scale, r6, type V3 } from "./vec";

export type JobObject =
  | { id: string; index: number; kind: "mesh"; mesh: Mesh; bevelM: number;
      material: JobMaterial }
  | { id: string; index: number; kind: "model"; path: string;
      scale: number; rotationZDeg: number; offset: V3;
      material: JobMaterial | null };

export interface JobMaterial {
  color: string; metallic: number; roughness: number; emission: number;
}

export interface RenderJob {
  name: string;
  canvas: { width: number; height: number };
  samples: number;
  seed: number;
  passes: PassName[];
  background: { color: string } | { transparent: true }
    | { hdri: string; strength?: number };
  floor: { color: string; shadowCatcher: boolean } | null;
  objects: JobObject[];
  lights: Required<Pick<LightSpec, "kind" | "energy">>[] & unknown[];
  camera: { fovDeg: number; fstop: number | null; focus: V3 };
  poses: PoseSpec[];
  subject: Subject;
}

/** Bounds of each model file as imported, found by `inspectModels`. */
export type ModelBounds = Record<string, Bounds>;

const material = (o: ObjectSpec): JobMaterial => ({
  color: o.material?.color ?? "#c8c8c8",
  metallic: o.material?.metallic ?? 0,
  roughness: o.material?.roughness ?? 0.5,
  emission: o.material?.emission ?? 0,
});

function rotateZ(v: V3, deg: number): V3 {
  const a = rad(deg);
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a),
    v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
}

/** Scale, turn about z, then move so the box sits at the position. */
function place(vs: V3[], t: Transform | undefined, grounded: boolean):
  { vertices: V3[]; shift: V3 } {
  const k = t?.scale ?? 1, rz = t?.rotationDeg?.[2] ?? 0;
  const turned = vs.map((v) => rotateZ(scale(v, k), rz));
  const b = bounds(turned);
  const pos = t?.position ?? [0, 0, 0];
  const shift: V3 = rv([pos[0] - b.center[0], pos[1] - b.center[1],
    grounded ? pos[2] - b.min[2] : pos[2] - b.center[2]]);
  return { vertices: turned.map((v) => rv(add(v, shift))), shift };
}

function compileObject(o: ObjectSpec, i: number, mb: ModelBounds):
  { job: JobObject; box: Bounds } {
  const grounded = o.grounded ?? true;
  if (o.product) {
    const p = buildProduct(o.product);
    const { vertices } = place(p.mesh.vertices, o.transform, grounded);
    return { job: { id: o.id, index: i + 1, kind: "mesh",
      mesh: { ...p.mesh, vertices }, bevelM: p.bevelM,
      material: material(o) }, box: bounds(vertices) };
  }
  const raw = mb[o.model!];
  if (!raw) throw new Error(`no bounds for model ${o.model}: inspect first`);
  const { vertices, shift } = place(boxCorners(raw), o.transform, grounded);
  return { job: { id: o.id, index: i + 1, kind: "model", path: o.model!,
    scale: o.transform?.scale ?? 1,
    rotationZDeg: o.transform?.rotationDeg?.[2] ?? 0, offset: shift,
    material: o.material ? material(o) : null }, box: bounds(vertices) };
}

function boxCorners(b: Bounds): V3[] {
  const out: V3[] = [];
  for (const x of [b.min[0], b.max[0]]) {
    for (const y of [b.min[1], b.max[1]]) {
      for (const z of [b.min[2], b.max[2]]) out.push([x, y, z]);
    }
  }
  return out;
}

// A white card at 1 m reads `k` under an area light of k * d * d * AREA_K
// watts at distance d (measured in Blender, see the studio package).
const AREA_K = 10.93;

export function studioLights(s: Subject): LightSpec[] {
  const d = s.radius * 3.2, c = s.center;
  const w = (k: number): number => r6(k * d * d * AREA_K);
  return [
    { kind: "area", position: add(c, [-d, -d, d]), target: c,
      energy: w(3.2), size: s.radius * 3 },
    { kind: "area", position: add(c, [d, -d * 0.6, d * 0.3]), target: c,
      energy: w(1.2), size: s.radius * 4 },
    { kind: "area", position: add(c, [0, d, d * 0.8]), target: c,
      energy: w(2.0), size: s.radius * 2 },
  ];
}

export function compileScene(input: SceneSpec, mb: ModelBounds = {}):
  RenderJob {
  const spec = validateScene(input);
  const parts = spec.objects.map((o, i) => compileObject(o, i, mb));
  const box = bounds(parts.flatMap((p) => [p.box.min, p.box.max]));
  const subject: Subject = { center: rv(box.center),
    radius: r6(len(box.size) / 2) };
  const fov = spec.camera.fovDeg ?? 35;
  const poses = expandViews(spec.camera.views, subject, fov,
    spec.camera.fit ?? 1.25);
  const lights = spec.lights === "studio" || !spec.lights
    ? studioLights(subject) : spec.lights;
  return { name: spec.name, canvas: spec.canvas,
    samples: spec.samples ?? 64, seed: spec.seed ?? 1,
    passes: spec.passes ?? ["beauty"],
    background: spec.background ?? { color: "#f2f2f2" },
    floor: spec.floor === false ? null : {
      color: spec.floor?.color ?? "#e8e8e8",
      shadowCatcher: spec.floor?.shadowCatcher ?? false },
    objects: parts.map((p) => p.job),
    lights: lights as RenderJob["lights"],
    camera: { fovDeg: fov, fstop: spec.camera.fstop ?? null,
      focus: subject.center }, poses, subject };
}
