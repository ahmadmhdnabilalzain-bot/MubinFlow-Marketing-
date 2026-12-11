import { afterAll, describe, expect, it } from "vitest";
import { closeOcr } from "../src/ocr";
import { statusOf, readBackText } from "../src/readback";
import { CLEAN, kufi, ocrReady, skipWhy } from "./helpers";

afterAll(closeOcr);

describe("read-back thresholds", () => {
  it("passes at nine in ten, fails only when large text is lost", () => {
    expect(statusOf(0.9, 16)).toBe("passed");
    expect(statusOf(0.8, 64)).toBe("unsure");
    expect(statusOf(0.3, 16)).toBe("unsure");
    expect(statusOf(0.3, 32)).toBe("failed");
  });
});

describe.skipIf(!ocrReady)("read-back by OCR", () => {
  it("reads clean text back at 16, 24, 32 and 64 px", async () => {
    const r = await readBackText({ shaper: kufi(), text: CLEAN });
    expect(r.sizes.map((s) => s.size)).toEqual([16, 24, 32, 64]);
    for (const s of r.sizes) {
      expect(s.status, `size ${s.size}`).toBe("passed");
    }
    expect(r.findings).toEqual([]);
  });

  it("reports letters reversed, with a crop", async () => {
    const r = await readBackText({ shaper: kufi(), sizes: [64, 32],
      text: "مرحبا بكم في نيبم فلو", expected: "مرحبا بكم في مبين فلو" });
    expect(r.sizes[0]?.status).not.toBe("passed");
    const f = r.findings.find((x) => x.where.span === "مبين");
    expect(f?.kind).toBe("word-reversed");
    expect(f?.level).toBe("error");
    expect(r.crops.has(f?.crop ?? "")).toBe(true);
  });

  it("reports words in the wrong order", async () => {
    const r = await readBackText({ shaper: kufi(), sizes: [64],
      text: "فلو مبين في بكم مرحبا",
      expected: "مرحبا بكم في مبين فلو" });
    expect(r.findings.some((f) => f.kind === "word-reversed")).toBe(true);
    expect(r.sizes[0]?.ratio).toBeLessThan(0.9);
  });

  it("reports a missing glyph as words that do not read", async () => {
    const r = await readBackText({ shaper: kufi(), sizes: [64],
      text: "مرحبا 你好 بكم", expected: "مرحبا مرحبا بكم" });
    expect(r.findings.some((f) => f.kind === "word-unread")).toBe(true);
  });
});

describe.skipIf(ocrReady)("read-back (skipped)", () => {
  it.skip(skipWhy, () => {});
});
