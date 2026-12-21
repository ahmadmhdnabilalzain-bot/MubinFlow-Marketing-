// 4wj on the web: a client's film goes to storage by the address it is
// given (not through the server), is checked after, and is sent back as
// a stream; and a model of up to 200 MB is taken as the body of the
// request. Refusals are in words.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openFileFiles } from "../../../packages/host-file/src/files";
import { exportGlb, makeBottle } from "../../../packages/asset-pipe/src/index";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-21T09:00:00.000Z" }) } as never;
const state = vi.hoisted(() => ({ seat: null as null | {
  client: string | null; reader: string }, files: null as unknown }));
vi.mock("../src/server/seat", () => ({
  currentSeat: async () => state.seat }));
vi.mock("../src/server/host", () => ({
  kit: async () => ({ ports: { files: state.files } }) }));

const MP4 = [0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d];
const json = (url: string, body: object, method = "POST") =>
  new NextRequest(`http://x${url}`, { method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body) });

beforeEach(() => {
  state.files = openFileFiles(mkdtempSync(join(tmpdir(), "up-")), clock);
  state.seat = { client: "kestrel-bakery", reader: "client" };
});

async function ask(name: string, size: number) {
  const m = await import("../src/app/client/upload/route");
  const r = await m.POST(json("/client/upload", { name, size }));
  return { status: r.status, body: await r.json() };
}
async function send(url: string, bytes: Uint8Array) {
  const m = await import("../src/app/client/upload/[token]/route");
  const token = url.split("/").pop()!;
  return m.PUT(new NextRequest(`http://x${url}`, { method: "PUT",
    body: bytes as unknown as BodyInit }),
  { params: Promise.resolve({ token }) });
}
async function finish(upload: string) {
  const m = await import("../src/app/client/upload/finish/route");
  const r = await m.POST(json("/client/upload/finish", { upload }));
  return { status: r.status, body: await r.json() };
}

describe("a client's film, by an address", () => {
  it("is asked for, sent to, checked after and kept", async () => {
    const film = new Uint8Array(3 * 1024 * 1024).fill(9);
    film.set(MP4);
    const a = await ask("film.mp4", film.length);
    expect(a.status).toBe(200);
    expect(a.body.url).toMatch(/^\/client\/upload\/[0-9a-f]{24}$/);
    expect((await send(a.body.url, film)).status).toBe(204);
    const f = await finish(a.body.upload);
    expect(f.status).toBe(200);
    expect(f.body).toMatchObject({ ok: true, size: film.length });
    const back = await (state.files as any).readStream("kestrel-bakery",
      f.body.ref);
    expect(back.size).toBe(film.length);
  });
  it("is refused in words when over 2 GB or of a type we do not take",
    async () => {
      const big = await ask("film.mp4", 3 * 1024 ** 3);
      expect(big.status).toBe(422);
      expect(big.body.why).toMatch(/3\.0 GB.*at most 2\.0 GB/);
      const exe = await ask("run.exe", 1000);
      expect(exe.body.why).toMatch(/"exe" is not a type we take for media/);
    });
  it("is refused after it arrives if it is not the type its name says",
    async () => {
      const a = await ask("film.mp4", 40);
      await send(a.body.url, new TextEncoder()
        .encode("MZ this is a program, not a film at all"));
      const f = await finish(a.body.upload);
      expect(f.status).toBe(422);
      expect(f.body.why).toMatch(/says it is mp4 but its contents are/);
    });
  it("is for a client's own person only", async () => {
    state.seat = null;
    expect((await ask("film.mp4", 100)).status).toBe(401);
    state.seat = { client: null, reader: "operator" };
    expect((await ask("film.mp4", 100)).status).toBe(403);
  });
});

describe("a model of more than 25 MB, as the body of the request", () => {
  it("is taken, and refused in words over 200 MB", async () => {
    process.env.MARKETING_MODEL_FOLDER = mkdtempSync(join(tmpdir(), "m-"));
    const m = await import("../src/app/client/model/[job]/route");
    const ctx = { params: Promise.resolve({ job: "job-1" }) };
    const glb = new Uint8Array(await exportGlb(makeBottle()));
    const ok = await m.POST(new NextRequest("http://x/client/model/job-1", {
      method: "POST", headers: { "x-file-name": "bottle.glb",
        "content-type": "model/gltf-binary" },
      body: glb as unknown as BodyInit }), ctx);
    expect(ok.status).toBe(200);
    const big = new Uint8Array(200 * 1024 * 1024 + 1);
    const no = await m.POST(new NextRequest("http://x/client/model/job-1", {
      method: "POST", headers: { "x-file-name": "big.glb",
        "content-type": "model/gltf-binary" },
      body: big as unknown as BodyInit }), ctx);
    expect(no.status).toBe(413);
    expect((await no.json()).why).toMatch(/a model file may be at most 200/);
  }, 120_000);
});
