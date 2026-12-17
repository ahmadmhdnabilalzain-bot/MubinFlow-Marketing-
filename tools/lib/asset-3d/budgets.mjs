// Budgets and measurement for exported assets (LEDGER 4oa).
import * as THREE from 'three';

export const MARKETING_BUDGETS = Object.freeze({
  model: { maxTriangles: 40000, maxBytes: 1_500_000, maxMaterials: 8 },
  environment: { maxTriangles: 120000, maxBytes: 3_000_000, maxMaterials: 40 },
});

export function budgetFor(item) {
  return item.family === 'environment'
    ? MARKETING_BUDGETS.environment
    : MARKETING_BUDGETS.model;
}

/** Triangles, materials and bounding box of a built scene. */
export function measure(root) {
  let triangles = 0;
  const mats = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    mats.add(o.material);
  });
  root.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(root);
  const size = b.getSize(new THREE.Vector3()).toArray();
  return { triangles: Math.round(triangles), materials: mats.size, size };
}

/** Problems of an asset against its budget; empty when it fits. */
export function checkBudget(item, stats, bytes) {
  const b = budgetFor(item);
  const out = [];
  if (stats.triangles > b.maxTriangles) {
    out.push(`${item.id}: ${stats.triangles} triangles over ${b.maxTriangles}`);
  }
  if (bytes > b.maxBytes) {
    out.push(`${item.id}: ${bytes} bytes over ${b.maxBytes}`);
  }
  if (stats.materials > b.maxMaterials) {
    out.push(`${item.id}: ${stats.materials} materials over ${b.maxMaterials}`);
  }
  if (stats.triangles < 12) out.push(`${item.id}: empty model`);
  return out;
}
