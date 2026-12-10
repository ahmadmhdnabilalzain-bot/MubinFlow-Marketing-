// Seedance prompts: each mode, shots, locks, references, sound,
// refusals and fitting to length. Stand-in specs only.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { codes, film, shot } from "./prompt-kit";

const ok = (r: ReturnType<typeof buildPrompt>) => {
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("seedance, from words", () => {
  it("writes the framing, one move, the action and the ending", () => {
    const r = ok(buildPrompt(film()));
    expect(r.prompt).toContain("Medium shot. Camera: slow push-in.");
    expect(r.prompt).toContain("A baker in a white apron lifts a loaf");
    expect(r.prompt).toContain("Light: window light.");
    expect(r.prompt).toContain("settles");
    expect(r.prompt.endsWith("No subtitles, no on-screen text."))
      .toBe(true);
  });
  it("keeps length, ratio and audio as fields, not words", () => {
    const r = ok(buildPrompt(film()));
    expect(r.fields).toEqual({ mode: "text", aspect_ratio: "9:16",
      generate_audio: true, duration: 5 });
    expect(r.prompt).not.toMatch(/9:16|5 seconds/);
  });
  it("sets audio off and writes no sound line", () => {
    const r = ok(buildPrompt(film({ sound: { mode: "off" } })));
    expect(r.fields.generate_audio).toBe(false);
    expect(r.prompt).not.toContain("Sound:");
  });
  it("uses the guide's marks for music, effects and speech", () => {
    const r = ok(buildPrompt(film({
      sound: { mode: "set", ambience: ["oven fan"],
        effects: ["tray clinks"], music: "soft oud" },
      shots: [shot({ lines: [{ speaker: "Baker", text: "Fresh." }] })],
    })));
    expect(r.prompt).toContain("Sound: oven fan, <tray clinks>, "
      + "(soft oud).");
    expect(r.prompt).toContain('{Baker: "Fresh."}');
  });
});

describe("seedance, shots", () => {
  const two = film({ seconds: 10, shots: [shot(),
    shot({ size: "close-up", move: "locked", half: true,
      action: "breaks the crust with both thumbs" })] });
  it("numbers shots, cuts, and closes each with a lock line", () => {
    const r = ok(buildPrompt(two));
    expect(r.prompt).toContain("Shot 1. Medium shot.");
    expect(r.prompt).toContain("Shot 2. Cut to close-up shot.");
    expect(r.prompt.match(/Hold: /g)).toHaveLength(2);
  });
  it("refuses an unknown camera word and names the known ones", () => {
    const r = buildPrompt(film({ shots: [shot({ move: "whoosh" })] }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.refusals[0]!.code).toBe("unknown-term");
      expect(r.refusals[0]!.message).toContain("push-in");
    }
  });
  it("refuses a far orbit and warns on a face with handheld", () => {
    const far = buildPrompt(film({ shots: [shot({ move: "orbit",
      degrees: 360 })] }));
    expect(far.ok).toBe(false);
    const h = ok(buildPrompt(film({ shots: [shot({ move: "handheld",
      size: "close-up" })] })));
    expect(codes(h, "warnings")).toContain("face-risk");
  });
  it("defaults a missing move to locked-off, with a warning", () => {
    const { move: _m, ...rest } = shot();
    const r = ok(buildPrompt(film({ shots: [rest as never] })));
    expect(r.prompt).toContain("locked-off");
    expect(codes(r, "warnings")).toContain("move-defaulted");
  });
  it("refuses a clip with too much for its seconds", () => {
    const s = (n: string) => shot({ subject: n,
      lines: [{ speaker: n, text: "Hello." }] });
    const r = buildPrompt(film({ seconds: 5,
      shots: [s("a"), s("b"), s("c"), s("d")] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals.map((x) => x.code))
      .toContain("overloaded");
  });
  it("refuses a length the family does not offer", () => {
    expect(buildPrompt(film({ seconds: 3 })).ok).toBe(false);
    expect(buildPrompt(film({ seconds: 31 })).ok).toBe(false);
  });
});

describe("seedance, modes and references", () => {
  const img = (tag: string, role: "first-frame" | "last-frame") =>
    ({ tag, kind: "image" as const, role, use: "" });
  it("binds the first and last frame by tag, exactly as given", () => {
    const r = ok(buildPrompt(film({ mode: "frames",
      refs: [img("@Image 1", "first-frame"),
        img("@Image 2", "last-frame")] })));
    expect(r.prompt).toContain("@Image 1 is the first frame.");
    expect(r.prompt).toContain("@Image 2 is the last frame.");
    expect(r.prompt).toContain("only the motion between");
  });
  it("binds each reference with what to take and what to ignore", () => {
    const r = ok(buildPrompt(film({ mode: "references",
      refs: [{ tag: "@Image1", kind: "image", role: "appearance",
        use: "the baker's face and apron" },
      { tag: "@Video1", kind: "video", role: "motion",
        use: "the pour" }] })));
    expect(r.prompt).toContain("@Image1 defines the appearance of the "
      + "baker's face and apron. Ignore the background and the pose "
      + "from it.");
    expect(r.prompt.indexOf("@Image1")).toBeLessThan(
      r.prompt.indexOf("@Video1"));
  });
  it("refuses text mode with references and image mode with two", () => {
    const x = { tag: "@Image 1", kind: "image" as const,
      role: "appearance" as const, use: "the tin" };
    expect(buildPrompt(film({ refs: [x] })).ok).toBe(false);
    expect(buildPrompt(film({ mode: "image", refs: [x, x] })).ok)
      .toBe(false);
  });
  it("refuses over 30 images and a repeated tag", () => {
    const refs = Array.from({ length: 31 }, (_, i) => ({
      tag: `@Image ${i + 1}`, kind: "image" as const,
      role: "appearance" as const, use: "a view of the tin" }));
    const r = buildPrompt(film({ mode: "references", refs }));
    expect(r.ok).toBe(false);
    const dup = buildPrompt(film({ mode: "references",
      refs: [refs[0]!, refs[0]!] }));
    expect(dup.ok).toBe(false);
  });
  it("writes an edit with no duration and a forward extend", () => {
    const src = [{ tag: "@Video 1", kind: "video" as const,
      role: "source" as const, use: "" }];
    const e = ok(buildPrompt(film({ mode: "edit", shots: [],
      refs: src, edit: { scope: "the apron", change: "make it red" } })));
    expect(e.fields.duration).toBeUndefined();
    expect(e.prompt).toContain("Edit scope: the apron.");
    const x = ok(buildPrompt(film({ mode: "extend", refs: src,
      seconds: 6, extend: { direction: "forward",
        state: "the loaf on the rack" } })));
    expect(x.prompt).toContain("The last frame of the source shows: "
      + "the loaf on the rack.");
  });
});

describe("seedance, what is never asked", () => {
  it("refuses words on screen but not a spoken line", () => {
    const bad = buildPrompt(film({ shots: [shot({
      action: "holds up a sign with the words SALE" })] }));
    expect(bad.ok).toBe(false);
    const said = ok(buildPrompt(film({ shots: [shot({
      lines: [{ speaker: "Baker", text: "Read the caption." }] })] })));
    expect(said.ok).toBe(true);
  });
  it("warns on boosters and classifier cues, refuses labels", () => {
    const w = ok(buildPrompt(film({ style: "masterpiece, 8k",
      shots: [shot({ action: "slices bread with a knife" })] })));
    const c = codes(w, "warnings");
    expect(c).toContain("booster");
    expect(c).toContain("cue-weapon");
    expect(buildPrompt(film({ style: "a power shift in the scene" }))
      .ok).toBe(false);
  });
  it("writes completed-later beats as 'do not yet'", () => {
    const r = ok(buildPrompt(film({ reserved: ["the customer pays"] })));
    expect(r.prompt).toContain("Do not yet show: the customer pays.");
  });
});

describe("fitting to length", () => {
  it("drops low-value clauses first and says which", () => {
    const long = "a long colour note ".repeat(80);
    const r = ok(buildPrompt(film({ style: long,
      reserved: ["x ".repeat(5)] })));
    expect(r.dropped).toContain("style");
    expect(r.prompt).toContain("A baker in a white apron");
    expect(r.words).toBeLessThanOrEqual(300);
  });
  it("refuses what cannot fit even after dropping", () => {
    const r = buildPrompt(film({ shots: [shot({
      action: "does a thing ".repeat(400) })] }));
    expect(r.ok).toBe(false);
  });
});
