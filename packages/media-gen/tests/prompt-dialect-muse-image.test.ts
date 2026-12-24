// Muse Image 2's dialect, from the guide record
// org/guide-coverage/muse-image-2 (read 2026-12-24). Stand-in specs only.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec } from "../src/prompt-types";
import { codes, pic } from "./prompt-kit";

type Over = { [K in keyof PictureSpec]?: PictureSpec[K] | undefined };
const tin = { tag: "@Image1", kind: "image" as const,
  role: "appearance" as const, use: "the tin's shape, lid and label" };
const spec = (o: Over = {}) => ({ ...pic({ family: "muse-image",
  subject: "the tin, centred in the lower half", refs: [tin] }),
...o }) as PictureSpec;
const muse = (o: Over = {}) => {
  const r = buildPrompt(spec(o));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("muse-image dialect", () => {
  it("orders shot, scene, physical evidence, context, finish", () => {
    const p = muse({ framing: "a close-up shot",
      details: "the tin presses into the linen", style: "film grain" })
      .prompt;
    const at = (s: string) => p.toLowerCase().indexOf(s.toLowerCase());
    expect(at("a close-up shot")).toBeGreaterThan(-1);
    expect(at("a close-up shot")).toBeLessThan(at("stone counter"));
    expect(at("stone counter")).toBeLessThan(at("presses into"));
    expect(at("presses into")).toBeLessThan(at("film grain"));
  });
  it("names each picture once, by its @Image tag, with its use", () => {
    const p = muse().prompt;
    expect(p).toContain("Use @Image1 for the tin's shape, lid and label.");
    expect(p.match(/@Image1/g)).toHaveLength(1);
  });
  it("writes an edit as one change and what stays", () => {
    const p = muse({ kind: "edit", change: "make the counter dark oak" })
      .prompt;
    expect(p).toContain("Change only this: make the counter dark oak.");
    expect(p).toContain("Keep the tin's shape, lid and label exactly as "
      + "it is.");
  });
  it("sends the ratio as fal takes it, and none for auto", () => {
    expect(muse().fields).toEqual({ aspect_ratio: "9:16" });
    expect(muse({ aspect: "auto" }).fields).toEqual({});
  });
  it("refuses a shape outside 1:4 to 4:1, a wrong or unsent tag, a "
    + "transparent ground and more than ten pictures", () => {
    const bad = (o: Over) => codes(buildPrompt(spec(o)), "refusals");
    expect(bad({ aspect: "1:5" })).toContain("aspect");
    expect(bad({ aspect: "9:2" })).toContain("aspect");
    expect(bad({ refs: [{ ...tin, tag: "@image1" }] })).toContain("ref-tag");
    expect(bad({ details: "match @Image2" })).toContain("ref-tag");
    expect(bad({ background: "transparent" })).toContain("background");
    expect(bad({ refs: Array.from({ length: 11 }, (_, i) => ({ ...tin,
      tag: `@Image${i + 1}` })) })).toContain("refs-over");
  });
  it("counts every mention of a tag towards the ten", () => {
    const refs = Array.from({ length: 10 }, (_, i) => ({ ...tin,
      tag: `@Image${i + 1}` }));
    expect(muse({ refs }).prompt).toContain("@Image10");
    expect(codes(buildPrompt(spec({ refs, details: "as in @Image1" })),
      "refusals")).toContain("refs-over");
  });
});
