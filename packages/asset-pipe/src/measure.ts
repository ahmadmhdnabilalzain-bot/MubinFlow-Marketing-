import type { Document, Node, Primitive } from "@gltf-transform/core";
import { ImageUtils } from "@gltf-transform/core";
import type { InstancedMesh } from "@gltf-transform/extensions";
import type { Budget, BudgetLine, Measure, Tier } from "./types";
import { BUDGETS } from "./types";

function primTriangles(p: Primitive): number {
  const idx = p.getIndices();
  const pos = p.getAttribute("POSITION");
  const n = idx ? idx.getCount() : (pos?.getCount() ?? 0);
  const mode = p.getMode();
  if (mode === 4) return Math.floor(n / 3);
  if (mode === 5 || mode === 6) return Math.max(0, n - 2);
  return 0;
}

/** Number of copies an instancing extension puts on one node. */
function copies(node: Node): number {
  const ext = node.getExtension<InstancedMesh>("EXT_mesh_gpu_instancing");
  return ext?.listAttributes()[0]?.getCount() ?? 1;
}

function geometry(doc: Document): { triangles: number; drawCalls: number } {
  let triangles = 0, drawCalls = 0;
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const n = copies(node);
    for (const p of mesh.listPrimitives()) {
      drawCalls += 1;
      triangles += primTriangles(p) * n;
    }
  }
  return { triangles, drawCalls };
}

/** Decoded size on the GPU: RGBA8 (or 1 byte a pixel for KTX2) plus mips. */
function textureBytes(doc: Document): number {
  let total = 0;
  for (const t of doc.getRoot().listTextures()) {
    const img = t.getImage();
    if (!img) continue;
    const [w, h] = ImageUtils.getSize(img, t.getMimeType()) ?? [0, 0];
    const bpp = t.getMimeType() === "image/ktx2" ? 1 : 4;
    total += Math.round(w * h * bpp * (4 / 3));
  }
  return total;
}

export function measure(doc: Document, fileBytes: number): Measure {
  return { ...geometry(doc), textureBytes: textureBytes(doc), fileBytes };
}

export function checkBudget(m: Measure, tier: Tier,
  budget: Budget = BUDGETS[tier]): BudgetLine[] {
  const keys: Array<keyof Budget> = ["triangles", "drawCalls",
    "textureBytes", "fileBytes"];
  return keys.map((key) => ({
    key, used: m[key], limit: budget[key], ok: m[key] <= budget[key],
  }));
}
