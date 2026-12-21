import { describe, expect, it } from "vitest";
import {
  emptyContinuity, planVoices, Sheet, type ContinuitySheet,
} from "../src";
import { lineLanguage } from "../src/storyboard-voice";
import type { Shot } from "../src/storyboard-shots";

const MARIAM = "voice-mariam-01";
const OMAR = "voice-omar-0001";
function cast(voices = true): ContinuitySheet {
  const c = emptyContinuity();
  c.characters.push({ id: "mariam", name: "Mariam (AI character)",
    references: [], ...(voices ? { voice: { id: MARIAM, language: "ar",
      note: "warm, quick, Emirati stall owner" } } : {}) });
  c.characters.push({ id: "omar", name: "Omar (AI character)",
    references: [], ...(voices ? { voice: { id: OMAR, language: "en" } }
      : {}) });
  return c;
}
const shot = (id: string, who: string, text: string): Shot => ({ id,
  scene: "s1", size: "close-up", angle: "eye-level", move: "static",
  seconds: 3, action: `${who} speaks`, cast: [who], line: { who, text } });
const SILENT: Shot = { id: "s1-1", scene: "s1", size: "wide",
  angle: "eye-level", move: "pan", seconds: 3, action: "the stall",
  cast: [] };

describe("a voice bound to a character", () => {
  it("gives two shots of one character the one voice id", () => {
    const p = planVoices(cast(), [SILENT,
      shot("s1-2", "Mariam", "مرحبا، تفضل"),
      shot("s1-3", "Omar", "Which are the sweetest?"),
      shot("s1-4", "Mariam", "هذه، الأحلى")]);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.jobs.map((j) => j.shot)).toEqual(["s1-2", "s1-3", "s1-4"]);
    const hers = p.jobs.filter((j) => j.who === "Mariam");
    expect(new Set(hers.map((j) => j.voiceId))).toEqual(new Set([MARIAM]));
    expect(p.jobs[1]!.voiceId).toBe(OMAR);
    for (const j of p.jobs) expect(Sheet.safeParse(j.sheet).success)
      .toBe(true);
  });
  it("refuses a character with no voice before any spend", () => {
    const p = planVoices(cast(false), [shot("s1-2", "Omar", "Hello")]);
    expect(p).toMatchObject({ ok: false });
    if (p.ok) return;
    expect(p.message).toContain("s1-2");
    expect(p.message).toContain("has no voice");
  });
  it("refuses all or none: one bad line stops the whole plan", () => {
    const c = cast(); delete c.characters[1]!.voice;
    const p = planVoices(c, [shot("s1-2", "Mariam", "مرحبا"),
      shot("s1-3", "Omar", "Hello")]);
    expect(p.ok).toBe(false);
  });
  it("refuses a speaker the sheet does not hold", () => {
    const p = planVoices(cast(), [shot("s1-2", "Layla", "Hello")]);
    expect(p).toMatchObject({ ok: false });
  });
  it("sends Arabic lines only to a voice with language ar", () => {
    const p = planVoices(cast(), [shot("s1-2", "Omar", "مرحبا")]);
    expect(p).toMatchObject({ ok: false });
    if (p.ok) return;
    expect(p.message).toContain("speaks en");
    const q = planVoices(cast(), [shot("s1-2", "Mariam", "Hello")]);
    expect(q.ok).toBe(false);
    const ok = planVoices(cast(), [shot("s1-2", "Mariam", "مرحبا")]);
    expect(ok.ok && ok.jobs[0]!.sheet.voice?.language).toBe("ar");
  });
  it("holds no character or client name in a request sheet", () => {
    const c = cast(); c.characters[0]!.name = "Mariam of Acme Dates";
    const p = planVoices(c, [shot("s1-2", "Mariam", "مرحبا")]);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    const text = JSON.stringify(p.jobs[0]!.sheet);
    expect(text).not.toMatch(/Acme|Mariam|note|warm/);
    expect(Object.keys(p.jobs[0]!.sheet).sort())
      .toEqual(["kind", "prompt", "purpose", "sheet", "voice"]);
  });
  it("plans no job for a silent shot", () => {
    const p = planVoices(cast(), [SILENT]);
    expect(p).toEqual({ ok: true, jobs: [] });
  });

  it("tells apart speakers whose names are in Arabic script", () => {
    const c = emptyContinuity();
    c.characters.push({ id: "maryam", name: "مريم", references: [],
      voice: { id: MARIAM, language: "ar" } });
    c.characters.push({ id: "omar-ar", name: "عمر", references: [],
      voice: { id: OMAR, language: "ar" } });
    const p = planVoices(c, [shot("s1-1", "عمر", "تفضل"),
      shot("s1-2", "مريم", "شكرا")]);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.jobs.map((j) => j.voiceId)).toEqual([OMAR, MARIAM]);
    const nobody = planVoices(c, [shot("s1-3", "سالم", "تفضل")]);
    expect(nobody.ok).toBe(false);
    if (!nobody.ok) expect(nobody.problems[0]).toMatch(/s1-3.*not a char/);
  });

  it("takes Arabic presentation forms as Arabic", () => {
    expect(lineLanguage("\uFEE3\uFEAE\uFEA4\uFE92\uFE8E")).toBe("ar");
    expect(lineLanguage("\uFDFA")).toBe("ar");
  });

  it("decides by the share of Arabic letters (follow-ups 3a)", () => {
    const street = "\u0627\u0644\u0634\u0627\u0631\u0639";
    const hello = "\u0645\u0631\u062D\u0628\u0627 \u0628\u0643\u0645";
    expect(lineLanguage(`Welcome to the new shop on ${street}`))
      .toBe("en");
    expect(lineLanguage(`${hello} \u0641\u064A shop`)).toBe("ar");
    expect(lineLanguage("\u0645\u0631\u062D\u0628\u0627 hi")).toBe("ar");
    expect(lineLanguage("\u0627\u0628 ab")).toBe("en");     // a tie
    expect(lineLanguage("12:30 !?")).toBe("en");              // no letters
    // vowel marks are not letters: they do not tip a line
    expect(lineLanguage("Open \u0645\u064E\u0631\u064E\u062D\u0628 now"))
      .toBe("en");
  });

  it("refuses a speaker with no name and a line with no words", () => {
    const blank = planVoices(cast(), [shot("s1-1", "  ", "Hello")]);
    expect(blank.ok).toBe(false);
    const mute = planVoices(cast(), [shot("s1-2", "Omar", "   ")]);
    expect(mute.ok).toBe(false);
    if (!mute.ok) expect(mute.problems[0]).toMatch(/s1-2.*no words/);
  });
});
