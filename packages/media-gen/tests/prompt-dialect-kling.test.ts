// Kling dialect as read from its maker. Stand-ins.
import { LIMITS, hardCharsFor } from "../src/prompt-limits";
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { codes, film, shot } from "./prompt-kit";

const ok = (r: ReturnType<typeof buildPrompt>) => {
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("kling, from the maker's guide", () => {
  const k = (o = {}) => ok(buildPrompt(film({ family: "kling", ...o })));
  it("is marked verified", () => {
    expect(codes(k(), "warnings")).not.toContain("family-unverified");
  });
  it("writes the framing, the camera in plain words and the action", () => {
    const r = k();
    expect(r.prompt).toContain("Medium shot. Camera: slow push-in.");
    expect(r.prompt).toContain("A baker in a white apron lifts a loaf");
    expect(r.prompt).toContain("Light: window light.");
  });
  it("keeps length, ratio and audio as fields, not words", () => {
    const r = k();
    expect(r.fields).toMatchObject({ aspect_ratio: "9:16", duration: 5,
      generate_audio: true });
    expect(r.prompt).not.toMatch(/9:16|5 seconds/);
  });
  it("keeps the speaker, line and tone together", () => {
    const r = k({ shots: [shot({ lines: [{ speaker: "Baker",
      text: "Fresh." }] })] });
    expect(r.prompt).toContain('{Baker: "Fresh."}');
  });
  it("writes ambience plainly and nothing when sound is off", () => {
    expect(k().prompt).toContain("Audio: oven fan hum.");
    const off = k({ sound: { mode: "off" } });
    expect(off.prompt).not.toContain("Audio:");
    expect(off.fields.generate_audio).toBe(false);
  });
  it("numbers each shot in a reduced form: the 4.0 page has none", () => {
    const r = buildPrompt(film({ family: "kling",
      shots: [shot(), shot({ half: true })], seconds: 10 }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.prompt).toMatch(/\[Shot 2\] (Cut to )?\w*\s?shot/i);
  });
  it("caps the prompt at 26,000 English, 11,000 other, no advice", () => {
    expect(LIMITS.kling.hardChars).toBe(26000);
    expect(LIMITS.kling.otherChars).toBe(11000);
    expect(LIMITS.kling.advisedChars).toBeUndefined();
    expect(LIMITS.kling.basis).toBe("maker");
  });
  it("picks the cap by the language of the text", () => {
    expect(hardCharsFor("kling", "A baker lifts a loaf.")).toBe(26000);
    expect(hardCharsFor("kling", "خباز يرفع رغيفا")).toBe(11000);
    expect(hardCharsFor("minimax", "خباز")).toBe(7000);
  });
  it("refuses 12,000 Arabic characters but takes 12,000 English", () => {
    const body = (w: string) => ({ shots: [shot({
      action: (w + " ").repeat(Math.ceil(12000 / (w.length + 1))) })] });
    const en = buildPrompt(film({ family: "kling", ...body("bake") }));
    const ar = buildPrompt(film({ family: "kling", ...body("يخبز") }));
    expect(JSON.stringify(ar)).toMatch(/too-long/);
    expect(JSON.stringify(en)).not.toMatch(/too-long/);
  });
});
