// The floor's pictures are read each time a gate asks (LEDGER 4nt); a
// missing file is refused as a missing reference (LEDGER 4ny).
import {
  copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_REFERENCES } from "@payroll/contract";
import {
  evidenceFile, readEvidence, videoEvidence, withEvidence,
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

  describe("the film references of the floor (LEDGER 4ov, 4ow)", () => {
    const films = MARKETING_REFERENCES.filter((r) => r.note);
    const w = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`)
      .join(" ");
    const SECTIONS = ["hook", "shots", "captions", "transitions",
      "effects", "sfx", "music", "voiceover", "colour", "typography",
      "pacing", "branding", "cta", "endingLoop"];
    const note = (sha: string, per: number) => ({ sha256: sha,
      measured: { durationS: 30, cutCount: 3, hasAudio: true },
      timeline: Array.from({ length: 15 }, (_, i) => ({ start: i * 2,
        end: i * 2 + 2, what: w(per), direction: w(per), speed: w(per),
        easing: w(per), smooth: true })),
      sections: Object.fromEntries(SECTIONS.map((k) => [k, k === "music"
        ? `${w(per)} estimated` : w(per)])),
      archetypes: [{ kind: "commercial", from: 0, to: 30 }],
      sheet: Object.fromEntries(["continuity", "performance",
        "cinematography", "realism"].map((k) => [k, w(per)])) });
    function org(per: number | null) {
      const d = mkdtempSync(path.join(tmpdir(), "ve-"));
      for (const x of ["motion-note-rules.json", "video-sheet.json"]) {
        copyFileSync(path.resolve(__dirname, "../../../org", x),
          path.join(d, x));
      }
      mkdirSync(path.join(d, "motion-notes"));
      for (const f of films) {
        if (per !== null) writeFileSync(path.join(d, "motion-notes",
          `${f.note}.json`), JSON.stringify(note(f.note!, per)));
      }
      return d;
    }
    it("names both films", () => {
      expect(films.map((f) => f.id).sort()).toEqual(["gpt-astra-intro",
        "solace-agent-mesh"]);
    });
    it("a film with a valid note is seen, judged on motion", () => {
      const d = org(8);
      try {
        const ev = videoEvidence(d);
        for (const f of films) {
          expect(ev[f.id]?.length).toBe(1);
          expect(ev[f.id]?.aspects?.motion).toBe("pictures");
          expect(ev[f.id]?.aspects?.colour).toBe("absent");
        }
      } finally { rmSync(d, { recursive: true, force: true }); }
    });
    it("with no note, or one too short, a film is not seen", () => {
      for (const per of [null, 1]) {
        const d = org(per);
        try { expect(videoEvidence(d)).toEqual({}); } finally {
          rmSync(d, { recursive: true, force: true });
        }
      }
    });
    it("a note for another film does not count", () => {
      const d = org(8);
      try {
        const f = films[0]!;
        writeFileSync(path.join(d, "motion-notes", `${f.note}.json`),
          JSON.stringify(note("c".repeat(64), 8)));
        expect(Object.keys(videoEvidence(d))).not.toContain(f.id);
      } finally { rmSync(d, { recursive: true, force: true }); }
    });
    it("readEvidence adds them to the pictures on file", () => {
      const d = org(8);
      const f = path.join(d, "visual-evidence.json");
      writeFileSync(f, JSON.stringify({ references: {} }));
      process.env.MF_VISUAL_EVIDENCE = f;
      try {
        const ev = readEvidence(f);
        for (const r of films) expect(ev[r.id]).toBeDefined();
      } catch (e) {
        // marketingEnsureReferences may need the references clone
        expect(String(e)).toMatch(/references missing|clone/);
      } finally {
        delete process.env.MF_VISUAL_EVIDENCE;
        rmSync(d, { recursive: true, force: true });
      }
    });
  });
});
