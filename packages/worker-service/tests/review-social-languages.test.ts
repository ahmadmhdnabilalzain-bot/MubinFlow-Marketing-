// Review of 01802ad19c: a post follows the language its newer release
// is in, and takes no file made for a language the piece is not in.
import { describe, expect, it } from "vitest";
import { filesOf } from "../src/approved-files";
import { storeApprovedPosts } from "../src/approved-posts";
import { AT, store } from "./posts-kit";

const HASH = "ab".repeat(32), ID = "rim_202612_001";
const KEY = "rim-202612-001";
const doc = (artifact: string, key: string | undefined, body: object,
  version = 1) => ({ key, period: "2026-12", body,
  envelope: { artifact, version, status: "released" } });
const calendar = (language: string, version: number) =>
  doc("content-calendar", undefined, {
    postSlots: [{ id: ID, slot: "2026-12-28 19:30",
      platform: "instagram" }],
    postContent: [{ id: ID, contentType: "reel" }],
    postMessage: [{ id: ID, language, hook: "New roast" }] }, version);
const film = doc("video-deliverable", KEY, {
  files: [{ fileHash: HASH }] });
const copy = (language: string, words: string, version: number) =>
  doc("copy-deliverable", KEY, { assets: [
    { language, body: [{ words }] }] }, version);

describe("a post whose language changes", () => {
  it("drops the language it had before", async () => {
    const x = store([calendar("fr", 1), film,
      copy("fr", "Frais ce matin.", 1)]);
    await storeApprovedPosts(x.s, "acme", AT);
    expect([...x.all["post"]!.values()][0].language).toBe("fr");
    const y = store([calendar("en", 2), film,
      copy("en", "Fresh today.", 2)]);
    for (const [name, rows] of Object.entries(x.all)) {
      y.all[name] = rows;
    }
    await storeApprovedPosts(y.s, "acme", AT);
    const post = [...y.all["post"]!.values()][0];
    expect(post.words).toBe("Fresh today.");
    expect(post.language).toBeUndefined();
  });
});

describe("the files of a piece", () => {
  it("leave out one made for a language it is not in", () => {
    const rows = ["fr", "en"].map((l) => ({ fileName: `p1_${l}.jpg`,
      fileHash: l.repeat(32) }));
    const jobs = rows.map((r) => ({ result: `${r.fileHash
      .slice(0, 24)} kept` }));
    expect(filesOf(rows, jobs, "image", "en"))
      .toEqual({ media: [jobs[1]!.result] });
  });
});
