// Veo's dialect, from the maker's guide. Stand-in specs only.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { codes, film, shot } from "./prompt-kit";

const veo = (o = {}) => buildPrompt(film({ family: "veo",
  seconds: 8, ...o }));

describe("veo dialect", () => {
  it("is verified and writes no head or windows", () => {
    const r = veo();
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(codes(r, "warnings")).not.toContain("family-unverified");
    expect(r.prompt).not.toMatch(/Shot 1/);
  });
  it("writes each sound in its own sentence", () => {
    const r = veo({ sound: { mode: "set", ambience: ["oven fan hum"],
      effects: ["tray clatter"], music: "soft oud" } });
    if (!r.ok) throw new Error("refused");
    expect(r.prompt).toContain("Ambient sound: oven fan hum.");
    expect(r.prompt).toContain("Sound effect: tray clatter.");
    expect(r.prompt).toContain("Music: soft oud.");
  });
  it("names unwanted things without no or don't", () => {
    const r = veo();
    if (!r.ok) throw new Error("refused");
    expect(r.prompt).toContain("Unwanted in the film: subtitles");
    expect(r.prompt).not.toMatch(/\b(no|don't|do not) subtitles/i);
  });
  it("sets length, ratio and audio as fields", () => {
    const r = veo({ aspect: "16:9", sound: { mode: "off" } });
    if (!r.ok) throw new Error("refused");
    expect(r.fields).toMatchObject({ aspect_ratio: "16:9",
      duration: 8, generate_audio: false });
  });
  it("writes speech in the maker's form and does not warn", () => {
    const r = veo({ shots: [shot({ lines: [{ speaker: "the baker",
      text: "Still warm" }] })] });
    if (!r.ok) throw new Error("refused");
    expect(r.prompt).toContain("The baker says: Still warm.");
    expect(r.prompt).not.toMatch(/[{}]/);
    expect(codes(r, "warnings")).not.toContain("fault-dialogue-form");
  });
  it("leaves other families' braced speech as it was", () => {
    const r = buildPrompt(film({ family: "kling", shots: [shot({
      lines: [{ speaker: "the baker", text: "Still warm" }] })] }));
    if (!r.ok) throw new Error("refused");
    expect(r.prompt).toContain('{the baker: "Still warm"}');
  });
  it("refuses a length or ratio the maker does not offer", () => {
    expect(veo({ seconds: 5 }).ok).toBe(false);
    expect(veo({ aspect: "1:1" }).ok).toBe(false);
  });
});
