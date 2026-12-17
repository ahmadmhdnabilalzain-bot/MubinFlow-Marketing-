// The floor's pictures are read each time a gate asks (LEDGER 4nt); a
// missing file means nothing is seen.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  evidenceFile, readEvidence, withEvidence,
} from "../src/server/visual-evidence";

describe("visual evidence at the edge", () => {
  it("is empty when no file exists, so nothing passes", () => {
    const d = mkdtempSync(path.join(tmpdir(), "ve-"));
    try {
      expect(evidenceFile({}, d)).toBeNull();
      expect(readEvidence(null)).toEqual({});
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
      expect(p.visualEvidence).toEqual({ a: ["x.png"] });
      writeFileSync(f, JSON.stringify({ references: {} }));
      expect(p.visualEvidence).toEqual({});
    } finally {
      delete process.env.MF_VISUAL_EVIDENCE;
      rmSync(d, { recursive: true, force: true });
    }
  });
});
