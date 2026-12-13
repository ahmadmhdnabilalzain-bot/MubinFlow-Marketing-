import {
  existsSync, mkdtempSync, readdirSync, readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  parseMedia, sha256File, storeFetcher, type Downloader,
} from "../src";
import { carousel } from "./fixture";

const enc = (s: string) => new TextEncoder().encode(s);
function downloader(opts: { cutAt?: string } = {}) {
  const seen: string[] = [];
  const d: Downloader = { async get(url) {
    seen.push(url);
    async function* body() {
      yield enc(`bytes of ${url}`);
      if (opts.cutAt && url.includes(opts.cutAt)) {
        throw new Error("connection cut");
      }
      yield enc(" end");
    }
    return { status: 200, body: body() };
  } };
  return { d, seen };
}
const fast = { gapMs: 0 };
const tmp = () => mkdtempSync(path.join(tmpdir(), "ig-fetch-"));

describe("storeFetcher", () => {
  it("stores files, fingerprints and a manifest", async () => {
    const dir = tmp();
    const { d } = downloader();
    const f = storeFetcher(dir, { downloader: d, ...fast,
      stamp: () => new Date("2026-12-11T00:00:00Z") });
    const post = parseMedia(carousel("car"))!;
    expect(await f.fetchPost("nook", post)).toEqual(
      { fetched: 3, skipped: 0 });
    const file = path.join(dir, "nook", "id_car", "2.mp4");
    expect(readFileSync(file, "utf8")).toContain("car2.mp4");
    const m = f.manifest("nook");
    const e = m.posts[0]!;
    expect(e).toMatchObject({ postId: "id_car", kind: "carousel",
      address: "https://www.instagram.com/p/car/" });
    expect(e.files[1]).toMatchObject({ path: "nook/id_car/2.mp4",
      sha256: await sha256File(file), fetchedAt: "2026-12-11T00:00:00.000Z" });
    expect(e.files[1]?.bytes).toBeGreaterThan(0);
  });

  it("fetches nothing new on a repeat run", async () => {
    const dir = tmp();
    const a = downloader();
    const post = parseMedia(carousel("car"))!;
    await storeFetcher(dir, { downloader: a.d, ...fast })
      .fetchPost("nook", post);
    const b = downloader();
    const r = await storeFetcher(dir, { downloader: b.d, ...fast })
      .fetchPost("nook", post);
    expect(r).toEqual({ fetched: 0, skipped: 3 });
    expect(b.seen).toEqual([]);
  });

  it("fetches again a file whose fingerprint no longer matches", async () => {
    const dir = tmp();
    const post = parseMedia(carousel("car"))!;
    const f = storeFetcher(dir, { downloader: downloader().d, ...fast });
    await f.fetchPost("nook", post);
    const { writeFileSync } = await import("node:fs");
    writeFileSync(path.join(dir, "nook", "id_car", "1.jpg"), "damaged");
    expect(await f.fetchPost("nook", post)).toEqual(
      { fetched: 1, skipped: 2 });
  });

  it("leaves no partial file when a download is cut off", async () => {
    const dir = tmp();
    const { d } = downloader({ cutAt: "car2.mp4" });
    const f = storeFetcher(dir, { downloader: d, ...fast });
    const post = parseMedia(carousel("car"))!;
    await expect(f.fetchPost("nook", post)).rejects.toThrow("cut");
    const left = readdirSync(path.join(dir, "nook", "id_car"));
    expect(left).toEqual(["1.jpg"]);
    expect(existsSync(path.join(dir, "nook", "manifest.json"))).toBe(false);
  });

  it("is off unless switched on", async () => {
    const f = storeFetcher(tmp(), fast);
    await expect(f.fetch("https://cdn.test/a.jpg", path.join(tmp(), "a")))
      .rejects.toThrow("off");
  });
});
