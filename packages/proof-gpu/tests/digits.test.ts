// One digit set per Arabic run, by the site's own rule: Arabic-Indic.
import { describe, expect, it } from "vitest";
import { DICT } from "../src/content";
import { formatCount } from "../src/count";

const WESTERN = /[0-9]/;
const INDIC = /[٠-٩]/;
const LATIN = /[A-Za-z]/;
// Runs as arabic-check cuts them: stretches without Latin letters.
const runs = (t: string): string[] => t.split(LATIN).filter((r) =>
  /[ء-ي]/.test(r));

describe("the particle count", () => {
  it("is Arabic-Indic in Arabic and Western in English", () => {
    expect(formatCount(24000, "ar")).toBe("٢٤٬٠٠٠");
    expect(formatCount(24000, "ar-AE")).toBe("٢٤٬٠٠٠");
    expect(formatCount(24000, "en")).toBe("24,000");
    expect(formatCount(40000, "en-GB")).toBe("40,000");
  });
  it("leaves no Western digit in any Arabic status run", () => {
    for (const k of ["status_webgpu", "status_webgl2"]) {
      const line = DICT.ar[k]!.replace("{n}", formatCount(24000, "ar"));
      for (const r of runs(line)) {
        expect(WESTERN.test(r), `${k}: ${r}`).toBe(false);
      }
      expect(INDIC.test(line)).toBe(true);
    }
  });
  it("keeps every Arabic run on one digit set across the site", () => {
    for (const [k, v] of Object.entries(DICT.ar)) {
      for (const r of runs(v)) {
        expect(WESTERN.test(r) && INDIC.test(r), `${k}: ${r}`).toBe(false);
        expect(WESTERN.test(r), `${k}: ${r}`).toBe(false);
      }
    }
  });
});
