// A fetch that connects only to an address it has just judged: the name
// is resolved once, inside the connection, so it cannot answer one way
// for the check and another for the request. No redirect is followed.
import { lookup } from "node:dns";
import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import type { LookupFunction } from "node:net";
import { Readable, type Transform } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate }
  from "node:zlib";
import { marketingSiteIpPrivate } from "@payroll/contract";

export type Resolved = { address: string; family: number };
/** `resolve` and `isPrivate` are seams for tests. */
export type PinSeams = {
  resolve?: (host: string) => Promise<Resolved[]>;
  isPrivate?: (ip: string) => boolean;
};

const all = (host: string) => new Promise<Resolved[]>((ok, no) =>
  lookup(host, { all: true }, (e, list) => (e ? no(e) : ok(list))));

/** A lookup that fails when any answer is not a public address. */
export function judgedLookup(s: PinSeams = {}): LookupFunction {
  const priv = s.isPrivate ?? marketingSiteIpPrivate;
  return (host, opts, done) => {
    (s.resolve ?? all)(host).then((list) => {
      if (list.length === 0 || list.some((a) => priv(a.address))) {
        return done(new Error("refused: the name resolves to a private "
          + "address"), "", 4);
      }
      if (opts.all) return done(null, list);
      done(null, list[0]!.address, list[0]!.family);
    }, (e: NodeJS.ErrnoException) => done(e, "", 4));
  };
}

const UNZIP: Record<string, () => Transform> = { gzip: createGunzip,
  deflate: createInflate, br: createBrotliDecompress };

/** The answer as a `Response`; a packed body is unpacked as it comes, so
 * a caller's byte cap counts what it really holds. */
function answer(res: IncomingMessage): Response {
  const status = res.statusCode ?? 502;
  const headers = new Headers();
  for (const [k, v] of Object.entries(res.headers)) {
    for (const one of [v ?? []].flat()) headers.append(k, one);
  }
  if (status === 204 || status === 205 || status === 304) {
    res.resume();
    return new Response(null, { status, headers });
  }
  const unzip = UNZIP[res.headers["content-encoding"] ?? ""]?.();
  if (unzip) res.on("error", (e) => unzip.destroy(e));
  const body = unzip ? res.pipe(unzip) : res;
  return new Response(Readable.toWeb(body) as ReadableStream,
    { status, headers });
}

/** A `fetch` for GET, over a connection to a judged address. */
export function pinnedFetch(s: PinSeams = {}): typeof fetch {
  const find = judgedLookup(s);
  return ((input: string | URL, init: RequestInit = {}) =>
    new Promise<Response>((ok, no) => {
      const u = new URL(input);
      const send = u.protocol === "https:" ? httpsRequest : httpRequest;
      const req = send(u, { agent: false, lookup: find,
        headers: { ...(init.headers as Record<string, string>),
          "accept-encoding": "identity" },
        ...(init.signal ? { signal: init.signal } : {}) },
      (res) => { try { ok(answer(res)); } catch (e) { no(e); } });
      req.on("error", no);
      req.end();
    })) as typeof fetch;
}
