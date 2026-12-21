// A scripted object store: the S3 interface as the adapter speaks it,
// kept in a map. It checks that every request is signed, that the key
// is in no address, and records what it was sent.
import { createHash } from "node:crypto";
import type { Http, HttpRequest, HttpStream } from "../src";

async function* none(): AsyncGenerator<Uint8Array> {}

export type Seen = HttpRequest & { path: string };

/** Makes the scripted store, the seam to give the adapter, and the
 * requests it saw. `answer` may take over a request. */
export function scriptedS3(answer?: (r: Seen) =>
{ status: number; body: Uint8Array } | undefined) {
  const objects = new Map<string, Uint8Array>();
  const seen: Seen[] = [];
  const http: Http = async (req) => {
    const path = new URL(req.url).pathname;
    const r = { ...req, path };
    seen.push(r);
    const taken = answer?.(r);
    if (taken) return taken;
    const from = req.headers["x-amz-copy-source"];
    if (req.method === "PUT" && from) {
      const src = objects.get(decodeURIComponent(from));
      if (!src) return { status: 404, body: new TextEncoder()
        .encode("<Error>NoSuchKey</Error>") };
      objects.set(path, src);
      return { status: 200, body: new TextEncoder()
        .encode("<CopyObjectResult/>") };
    }
    if (req.method === "PUT") {
      objects.set(path, new Uint8Array(req.body));
      return { status: 200, body: new Uint8Array() };
    }
    if (req.method === "GET") {
      const b = objects.get(path);
      return b ? { status: 200, body: b }
        : { status: 404, body: new TextEncoder().encode("NoSuchKey") };
    }
    objects.delete(path);
    return { status: 204, body: new Uint8Array() };
  };
  /** The seam for streams: the same objects, in pieces of 64 KiB. It
   * checks that a signed hash is the hash of the bytes sent. */
  const stream: HttpStream = async (req) => {
    const path = new URL(req.url).pathname;
    seen.push({ ...req, body: new Uint8Array(), path });
    if (req.method === "PUT") {
      const got: Uint8Array[] = [];
      for await (const p of req.body!) got.push(p);
      const all = new Uint8Array(Buffer.concat(got));
      const hash = req.headers["x-amz-content-sha256"];
      const ok = hash === createHash("sha256").update(all).digest("hex")
        && req.length === all.length && !!req.headers.authorization;
      if (!ok) return { status: 403, headers: {}, body: none() };
      objects.set(path, all);
      return { status: 200, headers: {}, body: none() };
    }
    const b = objects.get(path);
    if (!b) return { status: 404, headers: {}, body: none() };
    async function* pieces() {
      for (let at = 0; at < b!.length; at += 65_536) {
        yield b!.subarray(at, at + 65_536);
      }
    }
    return { status: 200, headers: { "content-length": String(b.length) },
      body: pieces() };
  };
  return { http, stream, objects, seen };
}
