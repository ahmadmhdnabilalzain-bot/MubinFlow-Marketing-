import { describe, expect, it } from "vitest";
import { listPosts, SAFETY_CAP, STUDY_LIMIT, type Post, type PostSource }
  from "../src";
import { studied } from "../src/report";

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

// Account of `n` posts, newest first, page size `size`; the ids in
// `pinned` are old posts shown first on page one. Counts page fetches.
function account(n: number, size: number, pinned: number[] = []) {
  const day = (i: number) => new Date(Date.UTC(2026, 0, 1)
    + (n - i) * 86_400_000).toISOString();
  const all = Array.from({ length: n }, (_, i) => ({ ...post(i),
    takenAt: day(i) }));
  const old = pinned.map((i) => all[i]!);
  const order = [...old, ...all.filter((p) => !old.includes(p))];
  const src: PostSource & { fetched: number } = { fetched: 0,
    async page(_h, c) {
      src.fetched += 1;
      const at = c === null ? 0 : Number(c);
      return { posts: order.slice(at, at + size),
        next: at + size < n ? String(at + size) : null };
    } };
  return src;
}

describe("listPosts with a limit", () => {
  it("is 30 by default for the study", () => {
    expect(STUDY_LIMIT).toBe(30);
  });
  it("keeps the 30 newest and drops old pinned posts", async () => {
    const src = account(40, 12, [38, 39]);
    const l = await listPosts(src, "x", { limit: STUDY_LIMIT });
    expect(l.posts).toHaveLength(30);
    const ids = l.posts.map((p) => p.id);
    expect(ids).toEqual(Array.from({ length: 30 }, (_, i) => `p${i}`));
    expect(ids).not.toContain("p38");
    expect(ids).not.toContain("p39");
    expect(l.all).toBe(false);
    expect(src.fetched).toBe(3);
    expect(l.pages).toBe(3);
  });
  it("fetches the fewest pages: 33 posts need 3 of 12", async () => {
    const src = account(200, 11);
    await listPosts(src, "x", { limit: 30 });
    expect(src.fetched).toBe(3);
  });
  it("studies every post of a small account", async () => {
    const l = await listPosts(account(12, 12), "x", { limit: 30 });
    expect(l.posts).toHaveLength(12);
    expect(l.all).toBe(true);
    expect(studied(l)).toBe("all 12 posts");
  });
  it("says plainly what the study covers", async () => {
    const l = await listPosts(account(40, 12), "x", { limit: 30 });
    expect(studied(l)).toMatch(
      /^the 30 most recent posts \(from 2026-\d\d-\d\d to 2026-/);
  });
  it("honours another limit", async () => {
    const l = await listPosts(account(40, 12), "x", { limit: 5 });
    expect(l.posts).toHaveLength(5);
    expect(l.limit).toBe(5);
  });
});
