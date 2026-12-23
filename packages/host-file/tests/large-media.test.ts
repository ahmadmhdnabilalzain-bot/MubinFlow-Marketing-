// 4wj: the product takes and delivers a client's film of at least
// 500 MB. A 600 MiB file (made sparse in a temp folder, never
// committed) goes through the local-disk store and back without the
// process holding it: its memory grows by far less than the file.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { open, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { openFileFiles } from "../src/files";
import { tempDir } from "./kit";

const MiB = 1024 * 1024;
const FILM = 600 * MiB;
const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-21T09:00:00.000Z" }) } as never;
const C = "demo-bakery";

/** A sparse file of `size` bytes that begins as an mp4 does. */
async function film(dir: string, name: string, size: number) {
  const path = join(dir, name);
  const fh = await open(path, "w");
  const head = Buffer.from([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69,
    0x73, 0x6f, 0x6d]);
  await fh.write(head, 0, head.length, 0);
  await fh.write(Buffer.from([1, 2, 3]), 0, 3, size - 3);
  await fh.close();
  return path;
}

const sha = (path: string) => new Promise<string>((done, fail) => {
  const h = createHash("sha256");
  createReadStream(path).on("data", (c) => h.update(c))
    .on("error", fail).on("end", () => done(h.digest("hex")));
});

/** The most the process's memory grew while `run` ran. */
async function growth(run: () => Promise<void>) {
  global.gc?.();
  const base = process.memoryUsage();
  let peak = 0;
  const tick = setInterval(() => {
    const m = process.memoryUsage();
    peak = Math.max(peak, m.rss - base.rss, m.arrayBuffers - base.arrayBuffers);
  }, 10);
  try { await run(); } finally { clearInterval(tick); }
  return peak;
}

async function* zeros(total: number, piece = MiB) {
  for (let sent = 0; sent < total; sent += piece) {
    yield new Uint8Array(Math.min(piece, total - sent));
  }
}

describe("a client's film of 600 MiB on the local disk", () => {
  it("goes in and out by streams, not held whole", async () => {
    const dir = await tempDir();
    const files = openFileFiles(join(dir, "store"), clock);
    const src = await film(dir, "film.mp4", FILM);
    let ref = "";
    const put = await growth(async () => {
      const r = await files.putFile(C, { purpose: "media", path: src });
      expect(r).toMatchObject({ ok: true, size: FILM });
      ref = (r as { ref: string }).ref;
    });
    const out = join(dir, "back.mp4");
    let seen = 0;
    const read = await growth(async () => {
      const r = await files.readStream(C, ref);
      expect(r.ok && r.size).toBe(FILM);
      if (r.ok) for await (const piece of r.stream) seen += piece.length;
      expect(await files.readToFile(C, ref, out)).toMatchObject({ ok: true,
        size: FILM });
    });
    expect(seen).toBe(FILM);
    expect((await stat(out)).size).toBe(FILM);
    expect(await sha(out)).toBe(await sha(src));
    expect(put).toBeLessThan(FILM / 4);
    expect(read).toBeLessThan(FILM / 4);
    await rm(dir, { recursive: true, force: true });
  }, 240_000);

  it("is refused in words when it is over the limit or the wrong type",
    async () => {
      const dir = await tempDir();
      const files = openFileFiles(join(dir, "store"), clock);
      const big = await files.uploadAddress(C, { purpose: "media",
        name: "film.mp4", size: 3 * 1024 * MiB, ttlSeconds: 600 });
      expect(big).toMatchObject({ ok: false, code: "invalid-input" });
      expect((big as { message: string }).message)
        .toMatch(/3\.0 GB.*at most 2\.0 GB/);
      const exe = await files.uploadAddress(C, { purpose: "media",
        name: "run.exe", size: 5 * MiB, ttlSeconds: 600 });
      expect((exe as { message: string }).message)
        .toMatch(/"exe" is not a type we take for media; send one of mp4/);
      const model = await files.putStream(C, { purpose: "model",
        extension: "glb", stream: zeros(200 * MiB + 1) });
      expect((model as { message: string }).message)
        .toMatch(/a model file may be at most 200\.0 MB/);
      expect(await files.putStream(C, { purpose: "model", extension: "glb",
        stream: zeros(200 * MiB) })).toMatchObject({ ok: true });
      await rm(dir, { recursive: true, force: true });
    }, 120_000);

  it("goes by a signed address, and its size and type are checked after",
    async () => {
      const dir = await tempDir();
      const files = openFileFiles(join(dir, "store"), clock);
      const send = async (name: string, path: string, size: number) => {
        const a = await files.uploadAddress(C, { purpose: "media", name,
          size, ttlSeconds: 600 });
        if (!a.ok) throw new Error(a.message);
        const token = a.url.split("/").pop()!;
        expect(await files.receiveUpload(token, createReadStream(path), C))
          .toMatchObject({ ok: true });
        return a.upload;
      };
      const good = await film(dir, "ok.mp4", 40 * MiB);
      const up = await send("ok.mp4", good, 40 * MiB);
      const done = await files.finishUpload(C, up);
      expect(done).toMatchObject({ ok: true, size: 40 * MiB });
      const fake = join(dir, "fake.mp4");
      const fh = await open(fake, "w");
      await fh.write("MZ this is a program, not a film");
      await fh.close();
      const bad = await send("fake.mp4", fake, 33);
      const refused = await files.finishUpload(C, bad);
      expect((refused as { message: string }).message).toMatch(
        /says it is mp4 but its contents are not a type we know/);
      expect(await files.readStream(C, bad))
        .toMatchObject({ ok: false, code: "not-found" });
      expect(await files.finishUpload(C, `${C}/media/${"a".repeat(24)}.mp4`))
        .toMatchObject({ ok: false });
      await rm(dir, { recursive: true, force: true });
    }, 120_000);
});
