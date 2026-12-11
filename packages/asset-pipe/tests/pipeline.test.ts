import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BUDGETS, buildReport, buildSample, checkBudget, exportGlb, formatReport,
  makeBlock, makeBottle, makeIO, makeSculpture, measure, optimise, SAMPLES,
} from "../src/index";

async function read(glb: Uint8Array) {
  return (await makeIO()).readBinary(glb);
}

describe("procedural models", () => {
  it("exports a bottle to a valid .glb with three meshes", async () => {
    const glb = await exportGlb(makeBottle());
    expect(Buffer.from(glb.subarray(0, 4)).toString()).toBe("glTF");
    const doc = await read(glb);
    expect(doc.getRoot().listMeshes().length).toBe(3);
  });

  it("builds the same sculpture every time", async () => {
    const a = await exportGlb(makeSculpture({ seed: 3 }));
    const b = await exportGlb(makeSculpture({ seed: 3 }));
    const c = await exportGlb(makeSculpture({ seed: 4 }));
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
    expect(Buffer.from(a).equals(Buffer.from(c))).toBe(false);
  });
});

describe("optimise", () => {
  it("turns repeated fins into one instanced draw", async () => {
    const raw = await exportGlb(makeBlock({ bays: 12 }));
    const before = measure(await read(raw), raw.byteLength);
    const out = await optimise(raw, { compression: "none" });
    const after = measure(out.doc, out.glb.byteLength);
    expect(before.drawCalls).toBe(15);
    expect(after.drawCalls).toBe(3);
    expect(after.triangles).toBe(before.triangles);
  });

  it("compresses geometry with meshopt and with draco", async () => {
    const raw = await exportGlb(makeSculpture());
    const none = await optimise(raw, { compression: "none" });
    const meshopt = await optimise(raw, { compression: "meshopt" });
    const draco = await optimise(raw, { compression: "draco" });
    expect(meshopt.glb.byteLength).toBeLessThan(none.glb.byteLength / 2);
    expect(draco.glb.byteLength).toBeLessThan(none.glb.byteLength / 2);
    const back = await read(draco.glb);
    expect(measure(back, 0).triangles).toBe(
      measure(none.doc, 0).triangles);
  });
});

describe("report and budget", () => {
  it("passes a small model and fails when a limit is tight", async () => {
    const out = await optimise(await exportGlb(makeBottle()));
    const ok = buildReport("b", out.doc, out.glb, "phone", out.steps);
    expect(ok.ok).toBe(true);
    const tight = checkBudget(ok.measure, "phone", {
      ...BUDGETS.phone, triangles: 100 });
    expect(tight.find((l) => l.key === "triangles")?.ok).toBe(false);
    expect(formatReport(ok)).toContain("within budget");
  });

  it("counts instanced triangles per copy", async () => {
    const out = await optimise(await exportGlb(makeSculpture()));
    expect(measure(out.doc, 0).triangles).toBeGreaterThan(15_000);
  });
});

describe("samples", () => {
  it("builds the three sample assets with a report each", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "ap-"));
    const reports = [];
    for (const s of SAMPLES) {
      reports.push(await buildSample(s, { outDir: dir, tier: "phone" }));
    }
    expect(reports.map((r) => r.name)).toEqual([
      "product-bottle", "abstract-sculpture", "architectural-block"]);
    for (const r of reports) {
      expect(r.ok).toBe(true);
      expect(existsSync(path.join(dir, `${r.name}.glb`))).toBe(true);
    }
    const block = JSON.parse(readFileSync(
      path.join(dir, "architectural-block.report.json"), "utf8"));
    expect(block.measure.textureBytes).toBeGreaterThan(0);
  });
});
