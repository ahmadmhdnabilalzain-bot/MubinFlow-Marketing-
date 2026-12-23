// A post with nothing to download does not end the whole study.
import { describe, expect, it } from "vitest";
import { studyAccount, type Post } from "../src";
import { NOW, rig } from "./kit";

describe("a post with no media", () => {
  it("is left out; the others are studied", async () => {
    const r = rig();
    const bare: Post = { ...r.fx.posts.find((p) => p.kind === "image")!,
      id: "bare", media: [], takenAt: NOW.toISOString() };
    const two = r.fx.posts.filter((p) => p.kind === "image").slice(0, 2);
    const source = { page: async () => (
      { posts: [bare, ...two], next: null }) };
    const a = await studyAccount({ ...r.seams, source }, { handle: "rivala",
      role: "rival", workDir: r.work, now: NOW });
    expect(a.pieces.map((p) => p.post.id)).toEqual(two.map((p) => p.id));
    expect(a.listing.posts).toHaveLength(3);
  }, 120000);
});

describe("a handle that would leave the work folder", () => {
  it("is refused before anything is listed", async () => {
    const r = rig();
    let asked = 0;
    const source = { page: async () => {
      asked += 1; return { posts: [], next: null }; } };
    for (const handle of ["..", "../x", "a/b"]) {
      await expect(studyAccount({ ...r.seams, source }, { handle,
        role: "rival", workDir: r.work, now: NOW })).rejects.toThrow();
    }
    expect(asked).toBe(0);
  }, 120000);
});
