import { createServer } from "node:http";
import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { decide, runCheck } from "../src/check";
import { closeOcr } from "../src/ocr";
import { renderText } from "../src/render";
import { toMarkdown, writeReport } from "../src/report";
import type { Finding, SizeResult } from "../src/types";
import { CLEAN, KUFI, kufi, kufiBytes, ocrReady, skipWhy } from "./helpers";

afterAll(closeOcr);

const err: Finding = { kind: "notdef", level: "error", message: "m",
  where: { line: 0, index: 0, span: "x" } };
const size = (ratio: number, s: number, status: SizeResult["status"]):
  SizeResult => ({ size: s, words: 10, read: ratio * 10, ratio, status });

describe("verdict", () => {
  it("fails on any error finding", () => {
    expect(decide([err], [], true).verdict).toBe("failed");
  });
  it("is unsure when the read-back is below the line", () => {
    const d = decide([], [size(0.8, 24, "unsure")], true);
    expect(d.verdict).toBe("unsure");
    expect(d.reasons[0]).toMatch(/24 px/);
  });
  it("is unsure, never passed, when OCR did not run", () => {
    expect(decide([], [], false).verdict).toBe("unsure");
  });
  it("fails when large text does not read back", () => {
    expect(decide([], [size(0.2, 64, "failed")], true).verdict)
      .toBe("failed");
  });
  it("passes with nothing found and every size read", () => {
    expect(decide([], [size(1, 16, "passed")], true).verdict)
      .toBe("passed");
  });
});

describe.skipIf(!ocrReady)("whole check", () => {
  it("passes clean text in a good font", async () => {
    const { result } = await runCheck({ text: CLEAN, font: KUFI });
    expect(result.findings).toEqual([]);
    expect(result.verdict).toBe("passed");
    expect(result.readBack).toHaveLength(4);
  });

  it("fails planted faults and locates each", async () => {
    const text = "مرحبا, بكم في مب‌ين فلو 25 و ٣٠";
    const { result } = await runCheck({ text, font: KUFI, sizes: [64] });
    expect(result.verdict).toBe("failed");
    const kinds = new Set(result.findings.map((f) => f.kind));
    for (const k of ["punctuation-latin", "join-broken", "digits-mixed"]) {
      expect(kinds.has(k as never), k).toBe(true);
    }
    for (const f of result.findings) {
      expect(f.where.span.length).toBeGreaterThan(0);
      expect(f.where.index).toBeGreaterThanOrEqual(0);
    }
  });

  it("reads a PNG back against the expected words", async () => {
    const png = await renderText(kufi(), CLEAN, 32);
    const { result } = await runCheck({ png, pngSize: 32,
      expected: CLEAN });
    expect(result.verdict).toBe("passed");
    const bad = await runCheck({ png, pngSize: 32,
      expected: "مرحبا بكم في موقعنا الجديد اليوم" });
    expect(bad.result.verdict).not.toBe("passed");
  });

  it("checks a page served on 127.0.0.1", async () => {
    const face = (kufiBytes as Buffer).toString("base64");
    const html = `<!doctype html><html lang="ar" dir="rtl"><style>`
      + `@font-face{font-family:K;src:url(data:font/ttf;base64,${face})}`
      + `body{font:32px K;margin:20px}</style><body><p>${CLEAN}</p>`;
    const srv = createServer((_q, res) => { res.end(html); });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    const port = (srv.address() as { port: number }).port;
    try {
      const { result } = await runCheck({
        page: { url: `http://127.0.0.1:${port}/` } });
      expect(result.findings).toEqual([]);
      expect(result.verdict).toBe("passed");
    } finally { srv.close(); }
  });

  it("writes the JSON, the Markdown and the crops", async () => {
    const { result, crops } = await runCheck({ font: KUFI, sizes: [64],
      text: "مرحبا بكم في نيبم فلو", expected: "مرحبا بكم في مبين فلو" });
    const dir = mkdtempSync(join(tmpdir(), "ac-"));
    writeReport(dir, result, crops);
    const json = JSON.parse(readFileSync(join(dir, "arabic-check.json"),
      "utf8"));
    expect(json.verdict).toBe(result.verdict);
    const md = readFileSync(join(dir, "arabic-check.md"), "utf8");
    expect(md).toContain("Verdict:");
    for (const f of result.findings) {
      if (f.crop) expect(existsSync(join(dir, f.crop))).toBe(true);
    }
  });
});

describe("report wording", () => {
  it("says automated readers and never a person or native speaker", () => {
    const md = toMarkdown({ verdict: "passed", reasons: [], findings: [],
      readBack: [], limits: [] });
    expect(md).toContain("automated readers");
    expect(md).not.toMatch(/native|human|person/i);
  });
});

describe.skipIf(ocrReady)("whole check (skipped)", () => {
  it.skip(skipWhy, () => {});
});
