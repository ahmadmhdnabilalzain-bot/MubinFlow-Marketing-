// Free model check: run before any paid or long render or upload.
// Every finding names its fix, so the job is right the first time.
import type { ModelBudget, ModelStats } from "./model-stats";

export interface ModelFinding {
  code: string;
  where: string;
  detail: string;
  fix: string;
}

export interface ModelReport {
  ok: boolean;
  findings: ModelFinding[];
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-4;
const MB = (n: number) => (n / 1024 / 1024).toFixed(1);

function meshFindings(s: ModelStats): ModelFinding[] {
  const out: ModelFinding[] = [];
  for (const m of s.meshes) {
    if ((m.openEdges ?? 0) > 0) out.push({ code: "non-manifold-open",
      where: m.name, detail: `${m.openEdges} open edges (holes)`,
      fix: "fill the holes or merge the loose vertices, then re-check" });
    if ((m.overSharedEdges ?? 0) > 0) out.push({ code: "non-manifold-shared",
      where: m.name, detail: `${m.overSharedEdges} edges used by 3+ faces`,
      fix: "split the extra faces off or delete the internal faces" });
    if ((m.flippedNormals ?? 0) > 0) out.push({ code: "flipped-normals",
      where: m.name, detail: `${m.flippedNormals} faces point inwards`,
      fix: "recalculate normals outside, then check the shading" });
    if (!m.scale.every((v) => near(v, 1))) out.push({ code: "unapplied-scale",
      where: m.name, detail: `scale is ${m.scale.join(", ")}`,
      fix: "apply the scale (Object > Apply > Scale) before export" });
  }
  return out;
}

function textureFindings(s: ModelStats, b: ModelBudget): ModelFinding[] {
  const out: ModelFinding[] = s.missingTextures.map((t) => ({
    code: "missing-texture", where: t, detail: "named but not in the file",
    fix: "re-link or embed the texture, or remove the material slot" }));
  for (const t of s.textures) {
    const side = Math.max(t.width, t.height);
    if (side > b.maxTextureSide || t.bytes > b.maxTextureBytes) {
      out.push({ code: "oversized-texture", where: t.name,
        detail: `${t.width}x${t.height}, ${MB(t.bytes)} MB`,
        fix: `resize to ${b.maxTextureSide}px or less and compress (KTX2)` });
    }
  }
  return out;
}

export function checkModel(s: ModelStats, b: ModelBudget): ModelReport {
  const findings = [...meshFindings(s), ...textureFindings(s, b)];
  const tris = s.meshes.reduce((n, m) => n + m.triangles, 0);
  if (tris > b.maxTriangles) findings.push({ code: "too-many-polygons",
    where: "scene", detail: `${tris} triangles, budget ${b.maxTriangles}`,
    fix: "decimate or bake detail into a normal map" });
  if (s.fileBytes > b.maxFileBytes) findings.push({ code: "file-too-big",
    where: "file",
    detail: `${MB(s.fileBytes)} MB, budget ${MB(b.maxFileBytes)}`,
    fix: "compress geometry (Draco or meshopt) and textures (KTX2)" });
  if (s.meshes.length === 0) findings.push({ code: "empty-model",
    where: "file", detail: "no meshes found",
    fix: "export the right objects" });
  return { ok: findings.length === 0, findings };
}
