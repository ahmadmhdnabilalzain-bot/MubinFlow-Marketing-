// A handle and a post id are checked before they become part of an
// address or a file path.
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  instagramSource, recordedTransport, storeFetcher,
} from "../src";

const post = (id: string) => ({ id, kind: "image", takenAt:
  "2026-12-01T00:00:00.000Z", url: "https://www.instagram.com/p/a/",
media: [{ url: "https://cdn.test/a.jpg", type: "image" }] }) as never;
const downloader = { async get() {
  return { status: 200, body: (async function* () {
    yield new Uint8Array([1]); })() };
} };

describe("a handle that is not an Instagram user name", () => {
  it.each(["../x", "a/b", "nook?x=1", "..", "", "a b", "x".repeat(31),
    "@nook", "nook#"])("is not asked for: %j", async (handle) => {
    const tr = recordedTransport([]);
    const src = instagramSource({ transport: tr, gapMs: 0 });
    const r = await src.pageResult(handle, null);
    expect(r.status).not.toBe("ok");
    expect(tr.calls).toHaveLength(0);
  });
  it("is not written to disk", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "ig-audit-"));
    const dir = path.join(root, "store");
    const f = storeFetcher(dir, { downloader, gapMs: 0 });
    await expect(f.fetchPost("../out", post("1"))).rejects.toThrow();
    await expect(f.fetchPost("nook", post("../../up"))).rejects.toThrow();
    expect(() => f.manifest("..")).toThrow();
    expect(readdirSync(root)).toEqual([]);
  });
});
