// An upload in progress survives a restart of the folder host, for one
// client and one use.
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openFileFiles } from "../src/files";

const C = "demo-bakery";
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }) } as never;
const film = () => (async function* () {
  yield new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73,
    0x6f, 0x6d]);
})();

describe("an upload address on the folder host", () => {
  it("is honoured after a restart, once, for its client", async () => {
    const dir = mkdtempSync(join(tmpdir(), "slots-"));
    const a = await openFileFiles(dir, clock).uploadAddress(C, {
      purpose: "media", name: "f.mp4", size: 12, ttlSeconds: 900 });
    if (!a.ok) throw new Error(a.message);
    const token = a.url.split("/").pop()!;
    expect(readdirSync(dir, { recursive: true }).join()).not
      .toContain(token);
    const files = openFileFiles(dir, clock);
    const send = (client: string) =>
      files.receiveUpload(token, film(), client);
    expect((await send("other-shop")).ok).toBe(false);
    const both = await Promise.all([send(C), send(C)]);
    expect(both.filter((x) => x.ok)).toHaveLength(1);
    expect((await files.finishUpload(C, a.upload)).ok).toBe(true);
  });
});
