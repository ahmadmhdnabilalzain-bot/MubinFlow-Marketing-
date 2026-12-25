// Flux 3.1's dialect, from the guide record org/guide-coverage/flux-3-1
// (read 2026-12-24). Stand-in specs only.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec } from "../src/prompt-types";
import { codes, pic } from "./prompt-kit";

type Over = { [K in keyof PictureSpec]?: PictureSpec[K] | undefined };
const spec = (o: Over = {}) => ({ ...pic({ family: "flux",
  subject: "the tin from image 1, centred in the lower half",
  refs: [{ tag: "image 1", kind: "image", role: "appearance",
    use: "the tin's shape, lid and label" }] }), ...o }) as PictureSpec;
const flux = (o: Over = {}) => {
  const r = buildPrompt(spec(o));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("flux dialect", () => {
  it("names the medium and look before subject, light last", () => {
    const p = flux({ style: "crisp studio photography",
      framing: "a close-up shot" }).prompt;
    const at = (s: string) => p.toLowerCase().indexOf(s.toLowerCase());
    expect(at("crisp studio photography")).toBeGreaterThan(-1);
    expect(at("crisp studio photography")).toBeLessThan(at("The tin from"));
    expect(at("The tin from")).toBeLessThan(at("stone counter"));
    expect(at("stone counter")).toBeLessThan(at("soft shadow"));
    expect(at("soft shadow")).toBeLessThan(at("a close-up shot"));
  });
  it("says what each picture supplies, by its number", () => {
    expect(flux().prompt).toContain(
      "Image 1 supplies the tin's shape, lid and label.");
  });
  it("writes only what is there: no negative words", () => {
    expect(flux().prompt).not.toMatch(/\b(no|not|without|ignore)\b/i);
    expect(flux({ kind: "person" }).prompt)
      .not.toMatch(/\b(no|not|without|nothing)\b/i);
  });
  it("writes an edit as the change and what stays", () => {
    const p = flux({ kind: "edit", change: "make the counter dark oak" })
      .prompt;
    expect(p).toContain("Change make the counter dark oak.");
    expect(p).toContain("Keep the tin's shape, lid and label exactly "
      + "unchanged.");
  });
  it("sends the ratio and keeps the model's own expansion off", () => {
    expect(flux().fields).toEqual({ aspect_ratio: "9:16",
      enable_prompt_expansion: false });
  });
  it("refuses a ratio fal does not take, a tag it does not name, a "
    + "transparent ground and more than ten pictures", () => {
    const bad = (o: Over) => codes(buildPrompt(spec(o)), "refusals");
    expect(bad({ aspect: "9:21" })).toContain("aspect");
    expect(bad({ refs: [{ tag: "@Image 1", kind: "image",
      role: "appearance", use: "the tin" }] })).toContain("ref-tag");
    expect(bad({ background: "transparent" })).toContain("background");
    expect(bad({ refs: Array.from({ length: 11 }, (_, i) => ({
      tag: `image ${i + 1}`, kind: "image" as const,
      role: "appearance" as const, use: "the tin" })) }))
      .toContain("refs-over");
  });
});
