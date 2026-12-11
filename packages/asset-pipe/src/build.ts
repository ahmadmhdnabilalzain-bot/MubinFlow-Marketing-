import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Object3D } from "three";
import { exportGlb } from "./export";
import { optimise, type OptimiseOptions } from "./optimise";
import { makeBlock } from "./procedural/block";
import { makeBottle } from "./procedural/bottle";
import { makeSculpture } from "./procedural/sculpture";
import { buildReport, formatReport } from "./report";
import { attachBaseColour, grainPng } from "./textures";
import type { LicenceRecord, Report, Tier } from "./types";

export interface Sample {
  name: string;
  make: () => Object3D;
  /** Material to give a generated grain texture, if any. */
  grain?: string;
}

export const SAMPLES: Sample[] = [
  { name: "product-bottle", make: () => makeBottle() },
  { name: "abstract-sculpture", make: () => makeSculpture() },
  { name: "architectural-block", make: () => makeBlock(),
    grain: "concrete" },
];

const PROCEDURAL: LicenceRecord = {
  source: "procedural", id: "made-in-code", licence: "MIT",
  url: "https://github.com/mrdoob/three.js", file: "(generated)",
};

export interface BuildOptions extends OptimiseOptions {
  outDir: string;
  tier?: Tier;
}

export async function buildSample(s: Sample,
  o: BuildOptions): Promise<Report> {
  let glb = await exportGlb(s.make());
  if (s.grain) {
    glb = await attachBaseColour(glb, s.grain, await grainPng(1024, 11));
  }
  const tier = o.tier ?? "desktop";
  const out = await optimise(glb, { ...o, tier });
  const report = buildReport(s.name, out.doc, out.glb, tier, out.steps,
    [PROCEDURAL]);
  mkdirSync(o.outDir, { recursive: true });
  writeFileSync(path.join(o.outDir, `${s.name}.glb`), out.glb);
  writeFileSync(path.join(o.outDir, `${s.name}.report.json`),
    JSON.stringify(report, null, 2));
  writeFileSync(path.join(o.outDir, `${s.name}.report.txt`),
    formatReport(report) + "\n");
  return report;
}

export async function buildAll(o: BuildOptions): Promise<Report[]> {
  const reports: Report[] = [];
  for (const s of SAMPLES) reports.push(await buildSample(s, o));
  return reports;
}
