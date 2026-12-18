// Nano Banana's dialect, from the maker's page. Stand-in specs only.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import type { PictureSpec } from "../src/prompt-types";
import { pic } from "./prompt-kit";

// An override may set a field to undefined to remove it.
type Over = { [K in keyof PictureSpec]?: PictureSpec[K] | undefined };
const nb = (o: Over = {}) => {
  const r = buildPrompt({ ...pic({ family: "nano-banana",
    kind: "illustration", refs: [], keep: [] }), ...o } as PictureSpec);
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r;
};

describe("nano banana dialect", () => {
  it("states the purpose and writes full sentences", () => {
    const r = nb({ style: "bold outlines and flat colour",
      framing: "a wide-angle shot", light: "soft morning sun" });
    expect(r.prompt).toContain("Create a product photograph for a");
    expect(r.prompt).toContain("The design features bold outlines");
    expect(r.prompt).toContain("Framed as a wide-angle shot.");
    expect(r.prompt).toContain("Lit by soft morning sun.");
  });
  it("uses no negative words", () => {
    const r = nb();
    expect(r.prompt).not.toMatch(/\b(no|without|don't)\b/i);
  });
  it("says only 'transparent' for an alpha asset", () => {
    const r = nb({ background: "transparent", clean: undefined });
    expect(r.prompt).toContain("isolated on a transparent background");
    expect(r.prompt).not.toMatch(/white background|solid background/);
    expect(r.fields.background).toBe("transparent");
  });
  it("leaves no clean zone on a transparent asset", () => {
    const r = nb({ background: "transparent" });
    expect(r.prompt).not.toContain("plain warm cream");
  });
  it("makes a photograph too: every picture is Nano Banana 3 (4pc)", () => {
    const r = buildPrompt(pic({ family: "nano-banana" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.prompt).toContain("Natural photographic detail");
    expect(nb().prompt).toContain("plain warm cream");
  });
});
