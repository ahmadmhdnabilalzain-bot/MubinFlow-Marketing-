// An upload address serves the client it was given to and no other.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { openFileFiles } from "../../../packages/host-file/src/files";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-21T09:00:00.000Z" }) } as never;
const state = vi.hoisted(() => ({ client: "kestrel-bakery",
  files: null as unknown }));
vi.mock("../src/server/seat", () => ({ currentSeat: async () => ({
  client: state.client, reader: "client" }) }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { files: state.files } }) }));

const bytes = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70,
  0x69, 0x73, 0x6f, 0x6d]);
async function send(token: string) {
  const m = await import("../src/app/client/upload/[token]/route");
  return m.PUT(new NextRequest(`http://x/client/upload/${token}`, {
    method: "PUT", body: bytes as unknown as BodyInit }),
  { params: Promise.resolve({ token }) });
}

describe("an upload address", () => {
  it("refuses another client's send, and still serves its own", async () => {
    state.files = openFileFiles(mkdtempSync(join(tmpdir(), "up-")), clock);
    const ask = await import("../src/app/client/upload/route");
    const a = await (await ask.POST(new NextRequest("http://x/client/upload",
      { method: "POST", body: JSON.stringify({ name: "film.mp4",
        size: bytes.length }) }))).json();
    const token = a.url.split("/").pop();
    state.client = "other-client";
    expect((await send(token)).status).toBe(403);
    state.client = "kestrel-bakery";
    expect((await send(token)).status).toBe(204);
  });
});
