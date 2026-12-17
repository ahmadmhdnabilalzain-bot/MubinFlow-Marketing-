// LEDGER 4mn: Gemini never touches Arabic. Each Google call refuses
// Arabic script before anything is sent: no key is opened, no http
// call is made. The English case beside each one shows the refusal
// is about Arabic, not about the call.
import { describe, expect, it } from "vitest";
import {
  hasArabicScript, isArabicCode,
} from "../src/arabic-guard";
import { geminiReview } from "../src/gemini-review";
import { googleFilm } from "../src/google-film";
import { googleImage } from "../src/google-image";
import { googleNanoBanana3 } from "../src/google-current-image";
import { geminiTranscribe } from "../src/stt-gemini";
import { json, scripted } from "./kit";

const AR = "اكتب هنا: مخبز الصباح";
const AUDIO = { bytes: new Uint8Array([1, 2, 3]), mime: "audio/wav",
  name: "a.wav" };
const none = scripted(() => json(200, {}));
const bad = () => { throw new Error("a call was made"); };
const req: any = { kind: "image", asked: {} };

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
  it("a review with Arabic in the system or the task", async () => {
    for (const i of [{ phase: "review", system: "x", task: AR },
      { phase: "review", system: AR, task: "x" }]) {
      const r: any = await geminiReview({ http: none.http, key: "",
        relay: "https://r.test" }, i);
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      expect(r.message).toContain("Arabic");
    }
    expect(none.seen).toHaveLength(0);
  });
  it("a review in English still goes out", async () => {
    const r: any = await geminiReview({ http: none.http, key: "",
      relay: "https://r.test" }, { phase: "review", system: "x", task: "y" });
    expect(r.message ?? "").not.toContain("Arabic");
    expect(none.seen).toHaveLength(1);
  });
  it("a picture or film prompt with Arabic script", async () => {
    const sheet: any = { prompt: `a sign that says ${AR}` };
    for (const a of [googleImage, googleNanoBanana3, googleFilm]) {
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
