#!/usr/bin/env node
// A client's flat SVG mark to a glb (rival gap horizonx.cap50). The mark
// is extruded by packages/vectorise/src/extrude.ts, packed with the
// pipeline's own exporter, and checked from the glb itself: ground
// contact (model-metrics), size and triangles (glb-check), file size
// (budgets). A mark that cannot be extruded, or a glb that fails a
// check, is refused in plain words. Tool code only: no quality claim.
//   node tools/svg-to-3d.mjs <mark.svg> [--out file.glb] [--size m]
//     [--depth m] [--pose upright|flat]
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { tsImport } from 'tsx/esm/api';
import { exportGlb } from './lib/asset-3d/glb.mjs';
import { finishProblems } from './lib/asset-3d/glb-check.mjs';
import { MARKETING_BUDGETS } from './lib/asset-3d/budgets.mjs';
import { mat } from './lib/asset-3d/shapes.mjs';
import { readParts } from './lib/glb-read.mjs';
import { bounds, groundReport, measures } from './lib/model-metrics.mjs';
import { pathToFileURL } from 'node:url';

const { extrudeSvg, Refusal } = await tsImport(
  '../packages/vectorise/src/extrude.ts', import.meta.url);
export { Refusal };

const BUDGET = MARKETING_BUDGETS.model;

/** The scene of the extruded parts: one mesh per shape, own colour. */
function sceneOf(parts) {
  const root = new THREE.Group();
  for (const p of parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p.positions, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(p.normals, 3));
    g.setIndex(new THREE.BufferAttribute(p.indices, 1));
    const m = new THREE.Mesh(g, mat(p.fill, 0.1, 0.6));
    m.name = p.name;
    root.add(m);
  }
  return root;
}

/** What is wrong with a finished mark glb, in plain words. */
export function markProblems(glb, report) {
  const parts = readParts(glb);
  if (parts.length === 0) return ['the glb holds no mesh'];
  const out = finishProblems(glb, { tris: report.triangles,
    maxTris: BUDGET.maxTriangles });
  const g = groundReport(parts);
  if (glb.length > BUDGET.maxBytes) {
    out.push(`the glb is ${glb.length} bytes, over ${BUDGET.maxBytes}`);
  }
  if (report.pose === 'flat') {
    const high = parts.filter((p) => bounds(p.positions).lo[1] > g.tolerance);
    if (high.length) out.push('a piece of the mark is off the ground');
  } else if (g.floating.length) {
    const names = g.floating.map((i) => parts[i].name).join(', ');
    out.push(`piece ${names} of the mark does not touch the base; `
      + 'lay the mark flat (--pose flat) or join the pieces');
  }
  return [...new Set(out)];
}

/** An SVG mark in, a checked glb out. Throws a Refusal in plain words. */
export async function svgToGlb(svg, opts = {}) {
  const { parts, report } = extrudeSvg(svg, opts);
  const glb = await exportGlb(sceneOf(parts), {});
  const problems = markProblems(glb, report);
  if (problems.length) throw new Refusal(problems.join('; '));
  const m = measures(readParts(glb));
  return { glb, report: { ...report, bytes: glb.length, vertices: m.vertices,
    parts: m.parts } };
}

const FLAGS = { '--out': 'out', '--size': 'size', '--depth': 'depth',
  '--pose': 'pose' };

function parse(argv) {
  const o = { file: null };
  for (let i = 0; i < argv.length; i++) {
    const key = FLAGS[argv[i]];
    if (!key) { o.file ??= argv[i]; continue; }
    o[key] = ['size', 'depth'].includes(key) ? Number(argv[++i])
      : argv[++i];
  }
  return o;
}

export async function main(argv) {
  const o = parse(argv);
  if (!o.file) {
    console.error('usage: node tools/svg-to-3d.mjs <mark.svg> [--out f.glb] '
      + '[--size m] [--depth m] [--pose upright|flat]');
    return 2;
  }
  const { out, file, ...opts } = o;
  try {
    const { glb, report } = await svgToGlb(fs.readFileSync(file, 'utf8'),
      opts);
    const to = out ?? path.join(path.dirname(file),
      `${path.basename(file, '.svg')}.glb`);
    fs.writeFileSync(to, glb);
    console.log(`wrote ${to}\n${JSON.stringify(report, null, 2)}`);
    return 0;
  } catch (e) {
    if (e.name !== 'Refusal') throw e;
    console.error(`refused: ${e.message}`);
    return 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = await main(process.argv.slice(2));
}
