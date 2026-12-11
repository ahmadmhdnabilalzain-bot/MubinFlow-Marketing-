import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { scoreFiles, screen, type PyResult, type Runner } from "../src";

const load = (n: string) => (JSON.parse(readFileSync(
  new URL(n, import.meta.url), "utf8")) as { results: PyResult[] })
  .results;

describe("aesthetic scorer (recorded)", () => {
  it("carries the scorer name and orders by the head's score", async () => {
    const run: Runner = async () => load("./recorded-aesthetic.json");
    const scored = await scoreFiles(["a", "b", "c"], {
      scorer: "aesthetic", run });
    expect(scored.every((s) => s.scorer === "aesthetic")).toBe(true);
    const out = screen(scored);
    expect(out.kept.map((k) => k.id))
      .toEqual(["grad.png", "flat.png", "noise.png"]);
    expect(out.passes).toBe(false);
  });
  it("reports the fallback when the weights are absent", async () => {
    const run: Runner = async () => [{
      file: "x.png", scorer: "heuristic", aesthetic: 5, fit: null,
      fallback: "weights-absent",
    }];
    const [row] = await scoreFiles(["x.png"], {
      scorer: "aesthetic", run });
    expect(row?.scorer).toBe("heuristic");
    expect(row?.fallback).toBe("weights-absent");
  });
});

// Optional: needs a venv with requirements-aesthetic.txt and the
// head in the cache folder (python3 py/score.py --download).
const py = process.env.IMAGE_SCORE_PYTHON;
const cache = process.env.IMAGE_SCORE_CACHE
  ?? `${process.env.HOME}/.cache/mubinflow/image-score`;
const ready = Boolean(py)
  && existsSync(`${cache}/sac+logos+ava1-l14-linearMSE.pth`);

describe.skipIf(!ready)("aesthetic scorer (real head)", () => {
  it("scores a generated picture with the real head", async () => {
    const file = join(tmpdir(), "image-score-real.png");
    // 1x1 grey PNG, enlarged by the preprocess step.
    writeFileSync(file, Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4" +
      "nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==", "base64"));
    const [row] = await scoreFiles([file], {
      scorer: "aesthetic" });
    expect(row?.scorer).toBe("aesthetic");
    expect(row?.aesthetic).toBeGreaterThan(0);
  }, 300_000);
});
