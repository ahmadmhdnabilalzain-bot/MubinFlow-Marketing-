// The floor's pictures are read each time a gate asks (LEDGER 4nt); a
// missing file is refused as a missing reference (LEDGER 4ny).
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  evidenceFile, readEvidence, withEvidence,
} from "../src/server/visual-evidence";

describe("visual evidence at the edge", () => {
  it("refuses when no file exists, so nothing passes", () => {
    const d = mkdtempSync(path.join(tmpdir(), "ve-"));
    try {
      expect(evidenceFile({}, d)).toBeNull();
      expect(() => readEvidence(null)).toThrow(/references missing/);
      expect(() => readEvidence(path.join(d, "none.json")))
        .toThrow(/references missing/);
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
  it("reads the file again at each ask", () => {
    const d = mkdtempSync(path.join(tmpdir(), "ve-"));
    const f = path.join(d, "ev.json");
    try {
      writeFileSync(f, JSON.stringify({ references: { a: {
        pictures: ["x.png"] } } }));
      const p = withEvidence({} as never) as { visualEvidence: object };
      process.env.MF_VISUAL_EVIDENCE = f;
      const ev = p.visualEvidence as Record<string, string[]>;
      expect([...(ev.a ?? [])]).toEqual(["x.png"]);
      expect(Object.keys(ev)).toEqual(["a"]);
      writeFileSync(f, JSON.stringify({ references: {} }));
      expect(p.visualEvidence).toEqual({});
    } finally {
      delete process.env.MF_VISUAL_EVIDENCE;
      rmSync(d, { recursive: true, force: true });
    }
  });
});
