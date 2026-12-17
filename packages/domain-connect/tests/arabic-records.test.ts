// LEDGER 4me: the Arabic of every guide is served because its filed
// record passes for the text as it is now. Change the Arabic of a guide
// without running the gate again (tools/arabic-gate.mjs run <guide>) and
// this fails, and the guide falls back to English until it passes.
import { describe, expect, it } from "vitest";
import { marketingArabicRecordProblems } from "@payroll/marketing-arabic-gate";
import { marketingSetupGuide, MARKETING_GUIDES } from "../src/guide";
import {
  marketingCommonArabicLines, marketingGuideArabicLines,
} from "../src/guide-arabic";
import { MARKETING_ARABIC_RECORDS } from "../src/guide-records";
import { marketingPlainArabicLines } from "../src/plain";

const RECS = [{ type: "A" as const, name: "@", value: "192.0.2.10",
  ttl: 14400 }];
const subjects: [string, ReturnType<typeof marketingCommonArabicLines>][] = [
  ["common", marketingCommonArabicLines()],
  ["plain", marketingPlainArabicLines()],
  ...MARKETING_GUIDES.map((g) => [g.id, marketingGuideArabicLines(g)] as
    [string, ReturnType<typeof marketingCommonArabicLines>])];

describe("the filed Arabic records", () => {
  it.each(subjects)("%s: the record passes for the text now in the "
    + "source", (id, lines) => {
    expect(marketingArabicRecordProblems(MARKETING_ARABIC_RECORDS[id],
      lines)).toEqual([]);
  });
  it.each(MARKETING_GUIDES.map((g) => g.id))("%s: the guide is served in "
    + "Arabic with the filed records", (id) => {
    const r = marketingSetupGuide(id, "client-site.ae", RECS, "ar");
    expect(r.ok && r.lang).toBe("ar");
    expect(r.ok && r.arabicHeld).toBeUndefined();
  });
  it("every record was made by two reviewers of two model families", () => {
    for (const [id] of subjects) {
      const rec = MARKETING_ARABIC_RECORDS[id] as { rounds: { reviews: {
        family: string; model: string }[] }[] };
      const last = rec.rounds[rec.rounds.length - 1]!.reviews;
      expect(last.map((v) => v.family).sort()).toEqual(["claude", "gemini"]);
      expect(last.map((v) => v.model).join()).toMatch(/gemini-4-carbon/);
    }
  });
});

describe("the guide of the hosting next step", () => {
  it("takes the language it was served in", async () => {
    const { marketingGuideFor } = await import("../src/hosting-next");
    const ip = { ip: "192.0.2.10", cname: "site.host.example" };
    const ar = marketingGuideFor("godaddy", "client-site.ae", ip, "ar");
    expect(ar).toMatchObject({ ready: true, lang: "ar" });
    expect(ar.ready && ar.holding).toBeUndefined();
  });
});
