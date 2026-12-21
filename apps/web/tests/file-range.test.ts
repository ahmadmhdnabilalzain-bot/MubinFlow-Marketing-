// A kept film is sent in pieces, and a Range is answered with 206 and
// a Content-Range (4wj), so a film of hundreds of megabytes can be
// played and sought without the server holding it.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { openFileFiles } from "../../../packages/host-file/src/files";
import { parseRange } from "../src/server/files";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-21T09:00:00.000Z" }) } as never;
const state = vi.hoisted(() => ({ files: null as unknown }));
vi.mock("../src/server/seat", () => ({ currentSeat: async () => ({
  session: "s", signer: {}, client: null, reader: "operator" }) }));
vi.mock("../src/server/host", () => ({ kit: async () => ({ ports: {
  files: state.files,
  identity: { require: async () => ({ ok: true }) } } }) }));

const N = 3 * 1024 * 1024 + 17;
const data = Uint8Array.from({ length: N }, (_, i) => (i * 7) % 251);
let url = "";

beforeAll(async () => {
  state.files = openFileFiles(mkdtempSync(join(tmpdir(), "rng-")), clock);
  const r = await (state.files as any).putStream("demo-bakery", {
    purpose: "media", extension: "mp4", stream: (async function* () {
      yield data;
    })() });
  // the address is the client, then the file reference (which begins
  // with the client too)
  url = `http://x/api/file/demo-bakery/${r.ref}`;
});

async function get(range?: string) {
  const m = await import("../src/app/api/file/[client]/[...ref]/route");
  const [client, ...ref] = url.replace("http://x/api/file/", "").split("/");
  const res = await m.GET(new Request(url, range
    ? { headers: { range } } : undefined),
  { params: Promise.resolve({ client: client!, ref }) });
  return { res, body: Buffer.from(await res.arrayBuffer()) };
}

describe("a Range on the download route", () => {
  it("sends the whole film with its length and says it takes ranges",
    async () => {
      const { res, body } = await get();
      expect(res.status).toBe(200);
      expect(res.headers.get("accept-ranges")).toBe("bytes");
      expect(res.headers.get("content-length")).toBe(String(N));
      expect(body.equals(Buffer.from(data))).toBe(true);
    });
  it("answers bytes a-b with 206 and a Content-Range", async () => {
    const { res, body } = await get("bytes=1000000-1000099");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range"))
      .toBe(`bytes 1000000-1000099/${N}`);
    expect(res.headers.get("content-length")).toBe("100");
    expect(body.equals(Buffer.from(data.subarray(1000000, 1000100))))
      .toBe(true);
  });
  it("answers an open end and a last-n range", async () => {
    const open = await get(`bytes=${N - 10}-`);
    expect(open.res.status).toBe(206);
    expect(open.body.equals(Buffer.from(data.subarray(N - 10)))).toBe(true);
    const last = await get("bytes=-25");
    expect(last.res.headers.get("content-range"))
      .toBe(`bytes ${N - 25}-${N - 1}/${N}`);
    expect(last.body.equals(Buffer.from(data.subarray(N - 25)))).toBe(true);
  });
  it("refuses a range past the end with 416 and the size", async () => {
    const r = await get(`bytes=${N}-${N + 5}`);
    expect(r.res.status).toBe(416);
    expect(r.res.headers.get("content-range")).toBe(`bytes */${N}`);
    expect((await get("bytes=abc")).res.status).toBe(416);
  });
  it("reads the header as HTTP does", () => {
    expect(parseRange(null, 100)).toBe("none");
    expect(parseRange("bytes=0-0", 100)).toEqual({ start: 0, end: 0 });
    expect(parseRange("bytes=90-500", 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange("bytes=-500", 100)).toEqual({ start: 0, end: 99 });
    expect(parseRange("bytes=5-2", 100)).toBe("bad");
    expect(parseRange("bytes=0-1,5-6", 100)).toBe("bad");
  });
});
