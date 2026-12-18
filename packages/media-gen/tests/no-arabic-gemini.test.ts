// LEDGER 4mn: Gemini never touches Arabic. Each Google call refuses
// Arabic script before anything is sent: no key is opened, no http
// call is made. The English case beside each one shows the refusal
// is about Arabic, not about the call.
import { describe, expect, it } from "vitest";
import {
  hasArabicScript, isArabicCode,
} from "../src/arabic-guard";
import { falAdapter } from "../src/adapter-fal";
import { geminiTranscribe } from "../src/stt-gemini";

const AR = "اكتب هنا: مخبز الصباح";
const AUDIO = { bytes: new Uint8Array([1, 2, 3]), mime: "audio/wav",
  name: "a.wav" };
const bad = () => { throw new Error("a call was made"); };
const req: any = { kind: "image", provider: "fal",
  model: "nano_banana_3", asked: { width: 1024, height: 1024 } };

describe("the Arabic guard", () => {
  it("sees Arabic script, not English or Arabic-Indic digits", () => {
    expect(hasArabicScript(AR)).toBe(true);
    expect(hasArabicScript("ﻣﺨﺒﺰ")).toBe(true);
    expect(hasArabicScript("a loaf, 12")).toBe(false);
    expect(isArabicCode("ar")).toBe(true);
    expect(isArabicCode("ar-EG")).toBe(true);
    expect(isArabicCode("ara")).toBe(true);
    expect(isArabicCode("en")).toBe(false);
    expect(isArabicCode(undefined)).toBe(false);
  });
});

describe("Gemini refuses Arabic", () => {
  it("a picture prompt with Arabic script", async () => {
    const sheet: any = { prompt: `a sign that says ${AR}` };
    for (const a of [falAdapter]) {
      const e: any = await a.estimate(req, sheet, 0, {} as any);
      expect(e).toMatchObject({ ok: false, code: "invalid-input" });
      expect(e.message).toContain("Arabic");
      const g: any = await a.generate({ http: bad, references: [] } as any,
        req, sheet);
      expect(g).toMatchObject({ ok: false, code: "invalid-input" });
      expect(g.message).toContain("Arabic");
    }
  });
  it("a transcript asked in Arabic, or with Arabic terms", async () => {
    for (const o of [{ language: "ar" as const }, { terms: [AR] }]) {
      const r: any = await geminiTranscribe({ key: "", relay: "https://r",
        http: bad }, AUDIO, o);
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
});
