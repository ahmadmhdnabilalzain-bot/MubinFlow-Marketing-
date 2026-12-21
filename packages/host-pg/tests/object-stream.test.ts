// The object form moves a file in pieces: a stream is sent with its
// length and a signed hash, an answer is read as it comes, a move is a
// copy and a delete in the store, and the browser's address is signed
// for exactly one size, with no secret in it.
import { describe, expect, it } from "vitest";
import { createHash, createHmac } from "node:crypto";
import { objectBlobs, presignPut, signingKey, type KeySource }
  from "../src";
import { scriptedS3 } from "./s3-seam";

const KEYS = { accessKeyId: "AKIATESTONLY00000000",
  secretAccessKey: "test-only-secret-never-real" };
const keys: KeySource = async () => ({ keys: KEYS });
const cfg = { endpoint: "https://s3.example.invalid", region: "eu-west-1",
  bucket: "demo-bucket", prefix: "marketing/", keys,
  now: () => new Date("2026-12-21T09:00:00.000Z") };

async function* pieces(n: number, size = 1 << 20) {
  for (let i = 0; i < n; i += 1) yield new Uint8Array(size).fill(i + 1);
}

describe("the object form, in pieces", () => {
  it("sends a stream with its length, and reads it back as one",
    async () => {
      const s = scriptedS3();
      const blobs = objectBlobs({ ...cfg, http: s.http, stream: s.stream });
      await blobs.putStream("demo-bakery", "demo-bakery/media/a.mp4",
        pieces(5));
      const put = s.seen.at(-1)!;
      expect(put.method).toBe("PUT");
      expect(put.headers["x-amz-content-sha256"]).toMatch(/^[0-9a-f]{64}$/);
      const got = await blobs.getStream("demo-bakery",
        "demo-bakery/media/a.mp4");
      expect(got?.size).toBe(5 << 20);
      let n = 0;
      for await (const p of got!.stream) n += p.length;
      expect(n).toBe(5 << 20);
      expect(await blobs.getStream("demo-bakery", "demo-bakery/media/b"))
        .toBeNull();
    });
  it("moves a file by copying it in the store, then deleting", async () => {
    const s = scriptedS3();
    const blobs = objectBlobs({ ...cfg, http: s.http, stream: s.stream });
    await blobs.putStream("demo-bakery", "demo-bakery/pending/x", pieces(2));
    await blobs.move("demo-bakery", "demo-bakery/pending/x",
      "demo-bakery/media/y");
    const names = [...s.objects.keys()];
    expect(names).toEqual(["/demo-bucket/marketing/demo-bakery/media/y"]);
    expect(s.seen.filter((r) => r.headers["x-amz-copy-source"]))
      .toHaveLength(1);
  });
  it("refuses with the store's words when the copy fails with a 200",
    async () => {
      const s = scriptedS3((r) => r.headers["x-amz-copy-source"]
        ? { status: 200, body: new TextEncoder()
          .encode("<Error><Code>InternalError</Code></Error>") }
        : undefined);
      const blobs = objectBlobs({ ...cfg, http: s.http, stream: s.stream });
      await expect(blobs.move("demo-bakery", "demo-bakery/pending/x",
        "demo-bakery/media/y")).rejects.toMatchObject({ code: "refused" });
    });
  it("signs an address for one size, with no secret in it", () => {
    const at = new Date("2026-12-21T09:00:00.000Z");
    const url = presignPut({ origin: "https://s3.example.invalid",
      host: "s3.example.invalid", path: "/b/k.mp4", length: 1234,
      region: "eu-west-1", at, ttlSeconds: 600, keys: KEYS });
    expect(url).not.toContain(KEYS.secretAccessKey);
    const u = new URL(url);
    expect(u.searchParams.get("X-Amz-SignedHeaders"))
      .toBe("content-length;host");
    expect(u.searchParams.get("X-Amz-Expires")).toBe("600");
    // The same signature, made again from the page's steps.
    const q = [...u.searchParams].filter(([k]) => k !== "X-Amz-Signature")
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
    const canonical = ["PUT", "/b/k.mp4", q, "content-length:1234",
      "host:s3.example.invalid", "", "content-length;host",
      "UNSIGNED-PAYLOAD"].join("\n");
    const sts = ["AWS4-HMAC-SHA256", "20261221T090000Z",
      "20261221/eu-west-1/s3/aws4_request",
      createHash("sha256").update(canonical).digest("hex")].join("\n");
    const sig = createHmac("sha256", signingKey(KEYS.secretAccessKey,
      "20261221", "eu-west-1", "s3")).update(sts).digest("hex");
    expect(u.searchParams.get("X-Amz-Signature")).toBe(sig);
  });
  it("gives the browser's address through the blob store", async () => {
    const blobs = objectBlobs({ ...cfg });
    const a = await blobs.sign!("demo-bakery", "demo-bakery/pending/x", 600,
      99);
    expect(a.url).toContain("/demo-bucket/marketing/demo-bakery/pending/x?");
  });
});
