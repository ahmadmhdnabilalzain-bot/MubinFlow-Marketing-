// LEDGER 4mn: Gemini never touches Arabic. Each Google call refuses
// Arabic script before anything is sent: no key is opened, no http
// call is made. The English case beside each one shows the refusal
// is about Arabic, not about the call.
import { describe, expect, it } from "vitest";
import {
  hasArabicScript, isArabicCode,
} from "../src/arabic-guard";
import { assertDoor, doorRefusal, geminiHttp } from "../src/gemini-door";
import { createInteraction } from "../src/google-common";
import { googleFilm } from "../src/google-film";
import { googleImage } from "../src/google-image";
import { googleNanoBanana3 } from "../src/google-current-image";
import { geminiTranscribe } from "../src/stt-gemini";

const AR = "اكتب هنا: مخبز الصباح";
const AUDIO = { bytes: new Uint8Array([1, 2, 3]), mime: "audio/wav",
  name: "a.wav" };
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

describe("the Gemini door (twin of tools/lib/gemini-door.mjs)", () => {
  const post = (o: object) => ({ method: "POST" as const, headers: {},
    url: "https://r/generativelanguage.googleapis.com/v1beta/x",
    body: JSON.stringify(o) });
  it("throws on Arabic letters, before any call", async () => {
    const c: any = { http: bad };
    const r = post({ input: [{ type: "text", text: AR }] });
    expect(() => assertDoor(r)).toThrow(/gemini door: no Arabic script/);
    await expect(geminiHttp(c, r)).rejects.toThrow(/Arabic script/);
    const text = { ...r, body: `plain text ${AR}` };
    expect(doorRefusal(text)).toMatch(/Arabic script/);
  });
  it("throws on an Arabic language code", () => {
    for (const code of ["ar", "ar-XX", "ara", "ARB"]) {
      expect(doorRefusal(post({ speechConfig: { languageCode: code } })))
        .toMatch(/language code/);
    }
    expect(doorRefusal(post({ language_code: "en-GB" }))).toBeNull();
  });
  it("throws on an audio or video task that asks for Arabic", () => {
    const film = { response_format: { type: "video" },
      input: [{ type: "text", text: "A voice speaking Arabic" }] };
    expect(doorRefusal(post(film))).toMatch(/audio or video task/);
    const clean = { ...film, input: [{ type: "text",
      text: "No Arabic text anywhere; English only" }] };
    expect(doorRefusal(post(clean))).toBeNull();
  });
  it("lets a text task describe Arabic text in English (4or)", () => {
    const d = { input: [{ type: "video", uri: "x" }, { type: "text",
      text: "Arabic text on screen is named, never copied" }] };
    expect(doorRefusal(post(d))).toBeNull();
  });
  it("a refusal in createInteraction is thrown, not a charge", async () => {
    const c: any = { http: bad, key: "k", relay: "https://r" };
    await expect(createInteraction(c, { input: AR }))
      .rejects.toThrow(/gemini door/);
  });
});
