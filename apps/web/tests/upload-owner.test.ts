// An upload address serves the client it was given to and no other,
// whichever copy of the server is asked.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { openFileFiles } from "../../../packages/host-file/src/files";
import { memoryKv } from "../src/server/shared-kv";

const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }) } as never;
const state = vi.hoisted(() => ({ client: "kestrel-bakery",
  files: null as unknown }));
vi.mock("../src/server/seat", () => ({ currentSeat: async () => ({
  client: state.client, reader: "client" }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { files: state.files } }) }));

const bytes = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70,
  0x69, 0x73, 0x6f, 0x6d]);
const kv = memoryKv();
/** A server copy with fresh module state over the same shared store. */
async function copy(store = kv) {
  // nothing of one copy's memory reaches the next
  delete (globalThis as { __mubinUploads?: unknown }).__mubinUploads;
  vi.resetModules();
  (await import("../src/server/shared-kv")).useSharedKv(store);
  return {
    ask: (await import("../src/app/client/upload/route")).POST,
    sink: (await import("../src/app/client/upload/[token]/route")).PUT };
}
type Copy = Awaited<ReturnType<typeof copy>>;
const given = async (c: Copy) => c.ask(new NextRequest(
  "http://x/client/upload", { method: "POST",
    body: JSON.stringify({ name: "film.mp4", size: bytes.length }) }));
const send = (c: Copy, token: string) => c.sink(new NextRequest(
  `http://x/client/upload/${token}`, { method: "PUT",
    body: bytes as unknown as BodyInit }),
{ params: Promise.resolve({ token }) });
const open = () => {
  state.client = "kestrel-bakery";
  state.files = openFileFiles(mkdtempSync(join(tmpdir(), "up-")), clock);
};

describe("an upload address", () => {
  it("is honoured by another copy, and only for its client", async () => {
    open();
    const a = await (await given(await copy())).json();
    const token = a.url.split("/").pop();
    const other = await copy();
    state.client = "other-client";
    expect((await send(other, token)).status).toBe(403);
    state.client = "kestrel-bakery";
    expect((await send(other, token)).status).toBe(204);
  });
  it("says try again when the owner cannot be read or kept", async () => {
    open();
    const a = await (await given(await copy())).json();
    const down = async () => { throw new Error("down"); };
    const broken = await copy({ ...kv, get: down, put: down });
    expect((await send(broken, a.url.split("/").pop())).status).toBe(503);
    expect((await given(broken)).status).toBe(503);
  });
});
