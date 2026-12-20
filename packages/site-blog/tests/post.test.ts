import { describe, expect, it } from "vitest";
import {
  bodyProblems, contentHash, draftPost, editPost, type PostBody,
} from "../src";
import { AR, CLIENT, draft, EN } from "./kit";

const bad = (b: Partial<PostBody>) => bodyProblems({ ...EN, ...b });

describe("a draft", () => {
  it("takes an English and an Arabic post and starts as a draft", () => {
    expect(draft(EN, "p1").status).toBe("draft");
    expect(draft(AR, "p2")).toMatchObject({ lang: "ar", status: "draft" });
  });
  it("holds no price and no price field", () => {
    expect(Object.keys(draft(EN, "p1")).join(" ")).not.toMatch(/price/i);
  });
  it("refuses a bad address, title, date or language", () => {
    expect(bad({ slug: "Has Spaces" })).toHaveLength(1);
    expect(bad({ title: "ab" })).toHaveLength(1);
    expect(bad({ at: "2026-12-18T09:00:00Z" })).toHaveLength(1);
    expect(bad({ at: "2026-12-18T09:00:00+05:30" })).toHaveLength(1);
    expect(bad({ lang: "fr" as never })).not.toHaveLength(0);
    expect(bad({ paragraphs: [] })).toHaveLength(1);
  });
  it("refuses an Arabic post written in English", () => {
    expect(bad({ lang: "ar" }).join()).toMatch(/in Arabic/);
  });
  it("refuses direction overrides and control characters", () => {
    expect(bad({ title: "Safe \u202Etitle" }).join()).toMatch(/override/);
    expect(bad({ paragraphs: ["a\u0000b"] }).join()).toMatch(/control/);
  });
  it("says why in a refusal that names the next step", () => {
    const r = draftPost(CLIENT, "p1", { ...EN, slug: "no way" });
    expect(r).toMatchObject({ ok: false, code: "draft-invalid",
      next: "retry" });
  });
});

describe("the content hash", () => {
  it("changes with the words and not with the status", () => {
    const a = draft(EN, "p1");
    const shown = { ...a, status: "shown" as const };
    expect(contentHash(a)).toBe(contentHash(shown));
    expect(contentHash(a)).not.toBe(contentHash({ ...a, title: "Other" }));
    expect(contentHash(a)).not.toBe(contentHash({ ...a,
      paragraphs: [...a.paragraphs, "More."] }));
  });
  it("an edit returns a draft with the approval gone", () => {
    const e = editPost({ ...draft(EN, "p1"), status: "approved" },
      { title: "Ramadan hours" });
    expect(e).toMatchObject({ ok: true, post: { status: "draft" } });
    expect("approval" in (e.ok ? e.post : {})).toBe(false);
  });
});
