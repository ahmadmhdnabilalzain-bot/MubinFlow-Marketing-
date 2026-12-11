// GPT Image dialect: stand-in specs, no model call.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec } from "../src/prompt-types";
import { codes, pic } from "./prompt-kit";

const ok = (o: Partial<PictureSpec>) => {
  const r = buildPrompt(pic(o));
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("gpt image dialect", () => {
  it("writes labelled sections on separate lines", () => {
    const r = ok({});
    expect(r.prompt).toContain("\nScene: ");
    expect(r.prompt).toContain("\nSubject: ");
    expect(r.prompt).toContain("\nConstraints: ");
    expect(r.prompt).toContain("No extra text, no logos, no watermark.");
  });
  it("asks for a real photograph on photo and product", () => {
    expect(ok({}).prompt).toContain("photorealistic");
    expect(ok({ kind: "illustration" }).prompt)
      .not.toContain("photorealistic");
  });
  it("an edit changes only one thing and lists what stays", () => {
    const r = ok({ kind: "edit", change: "the lid is gold" });
    expect(r.prompt).toContain("Change only: the lid is gold.");
    expect(r.prompt).toContain("Keep unchanged: the tin's shape");
  });
  it("sets quality, background and leaves complexity alone", () => {
    const p = ok({});
    expect(p.fields.quality).toBe("high");
    expect(p.fields.background).toBe("auto");
    const e = ok({ kind: "edit", change: "the lid is gold" });
    expect(e.fields.quality).toBe("medium");
    expect(e.fields).not.toHaveProperty("complexity");
    expect(e.fields).not.toHaveProperty("input_fidelity");
  });
  it("transparent means words, the field and a png", () => {
    const r = ok({ background: "transparent" });
    expect(r.prompt).toContain("fully transparent background");
    expect(r.prompt).toContain("no checkerboard");
    expect(r.fields.background).toBe("transparent");
    expect(r.fields.output_format).toBe("png");
    expect(ok({}).fields).not.toHaveProperty("output_format");
  });
  it("refuses words in the picture; warns with no reference", () => {
    const r = buildPrompt({ ...pic(), words: "SALE" } as PictureSpec);
    expect(r.ok).toBe(false);
    const w = ok({ refs: [], keep: [] });
    expect(codes(w, "warnings")).toContain("no-reference");
  });
});
