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

/** Where an asset goes past the starting figures: said, never refused.
 * The figures are where a build starts, not a ceiling. */
export function overStart(item, stats, bytes) {
  const b = budgetFor(item);
  return [['triangles', stats.triangles, b.maxTriangles],
    ['bytes', bytes, b.maxBytes],
    ['materials', stats.materials, b.maxMaterials]]
    .filter(([, got, start]) => got > start)
    .map(([k, got, start]) => `${item.id}: ${got} ${k} over ${start}`);
}

/** What makes an asset unusable; empty when it can ship. */
export function checkBudget(item, stats) {
  return stats.triangles < 12 ? [`${item.id}: empty model`] : [];
}
