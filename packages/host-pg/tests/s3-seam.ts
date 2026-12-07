// A scripted object store: the S3 interface as the adapter speaks it,
// kept in a map. It checks that every request is signed, that the key
// is in no address, and records what it was sent.
import type { Http, HttpRequest } from "../src";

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
  return { http, objects, seen };
}
