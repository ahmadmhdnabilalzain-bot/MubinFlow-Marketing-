import { describe, expect, it } from "vitest";
import { listPosts, SAFETY_CAP, type Post, type PostSource } from "../src";

const post = (i: number): Post => ({ id: `p${i}`, kind: "image",
  takenAt: "2026-01-01T00:00:00Z", caption: "", likes: 1, comments: 0,
  views: null, media: [] });
const many = (n: number, size: number): PostSource => ({
  async page(_h, c) {
    const at = c === null ? 0 : Number(c);
    const posts = Array.from({ length: Math.min(size, n - at) },
      (_, i) => post(at + i));
    return { posts, next: at + size < n ? String(at + size) : null };
  } });

describe("listPosts", () => {
  it("pages past 30 and 50 to the end", async () => {
    const l = await listPosts(many(137, 12), "x");
    expect(l.posts).toHaveLength(137);
    expect(l.pages).toBe(12);
    expect(l.capped).toBe(false);
  });
  it("reports the safety cap when it is hit", async () => {
    const l = await listPosts(many(2600, 50), "x");
    expect(SAFETY_CAP).toBe(2000);
    expect(l.posts).toHaveLength(2000);
    expect(l.capped).toBe(true);
  });
  it("is not capped when the end is exactly the cap", async () => {
    const l = await listPosts(many(2000, 50), "x");
    expect(l.posts).toHaveLength(2000);
    expect(l.capped).toBe(false);
  });
  it("stops on a repeated cursor and says so", async () => {
    const loop: PostSource = { async page() {
      return { posts: [post(1)], next: "same" };
    } };
    const l = await listPosts(loop, "x");
    expect(l.stalled).toBe(true);
    expect(l.posts).toHaveLength(1);
  });
  it("drops posts seen twice", async () => {
    const twice: PostSource = { async page(_h, c) {
      return c === null ? { posts: [post(1), post(2)], next: "a" }
        : { posts: [post(2), post(3)], next: null };
    } };
    expect((await listPosts(twice, "x")).posts.map((p) => p.id))
      .toEqual(["p1", "p2", "p3"]);
  });
});
