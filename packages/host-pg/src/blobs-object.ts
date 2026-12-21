// The bytes in an object store that speaks the S3 interface, written
// from AWS's public pages, read on 2026-12-06:
//   https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html
//   https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html
//   https://docs.aws.amazon.com/AmazonS3/latest/API/API_DeleteObject.html
// PutObject answers 200; GetObject answers 200 with the bytes, or 404
// `NoSuchKey` when there is none; DeleteObject answers 204. Addresses
// are path-style (`<endpoint>/<bucket>/<key>`), which the same pages
// say every Region supports. Signing is in `sigv4.ts`. Tests give the
// adapter a scripted `Http`; nothing here calls out by itself except
// the default `fetchHttp`, which the live proof uses.
import { createHash, randomBytes } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { BlobError, type BlobStore } from "./blobs";
import { presignPut, signRequest, uriEncode, type SigningKeys }
  from "./sigv4";

/** One request, and what came back. */
export type HttpRequest = { method: string; url: string;
  headers: Record<string, string>; body: Uint8Array };
/** The seam to the network. */
export type Http = (req: HttpRequest) =>
Promise<{ status: number; body: Uint8Array }>;

/** One request whose body, or answer, is a stream (a file too large to
 * hold), and what came back. */
export type HttpStream = (req: { method: string; url: string;
  headers: Record<string, string>; body?: AsyncIterable<Uint8Array>;
  length?: number }) => Promise<{ status: number;
  headers: Record<string, string>; body: AsyncIterable<Uint8Array> }>;

/** Gives the keys, or the name of the secret that is missing. */
export type KeySource = () => Promise<
{ keys: SigningKeys } | { missing: string }>;

/** What the object form is given. */
export type ObjectConfig = {
  /** For example `https://s3.eu-west-1.amazonaws.com`. */
  endpoint: string; region: string; bucket: string; prefix?: string;
  keys: KeySource; http?: Http; now?: () => Date;
  /** The seam for a file's bytes, sent and read in pieces. */
  stream?: HttpStream;
  /** Where a stream is kept on disk while it is sent (a send needs its
   * length first); the system's temp folder if none is given. */
  spool?: string;
};

/** The default seam: the platform's `fetch`. */
export const fetchHttp: Http = async (req) => {
  const r = await fetch(req.url, { method: req.method,
    headers: req.headers, ...(req.method === "PUT"
      ? { body: req.body as BodyInit } : {}) });
  return { status: r.status, body: new Uint8Array(await r.arrayBuffer()) };
};

/** The default seam for streams: the platform's `fetch`. */
export const fetchStream: HttpStream = async (req) => {
  const r = await fetch(req.url, { method: req.method, headers: {
    ...req.headers, ...(req.length !== undefined
      ? { "content-length": String(req.length) } : {}) },
  ...(req.body ? { body: Readable.toWeb(Readable.from(req.body)) as
      unknown as BodyInit, duplex: "half" } : {}) } as RequestInit);
  return { status: r.status, headers: Object.fromEntries(r.headers),
    body: (r.body ?? []) as AsyncIterable<Uint8Array> };
};

/** Keys taken through the Secrets port, by names the host chooses. */
export function keysFromSecrets(o: {
  secrets: MarketingSecrets; cap: MarketingAdapterCapability;
  holder: string; id: { name: string; ref?: string };
  secret: { name: string; ref?: string };
}): KeySource {
  const open = async (s: { name: string; ref?: string }) => {
    if (!s.ref) return null;
    try {
      const r = await o.secrets.open(o.holder, s.ref, o.cap);
      return r.ok && r.value.length > 0 ? r.value : null;
    } catch { return null; }
  };
  return async () => {
    const accessKeyId = await open(o.id);
    const secretAccessKey = await open(o.secret);
    if (!accessKeyId) return { missing: o.id.name };
    if (!secretAccessKey) return { missing: o.secret.name };
    return { keys: { accessKeyId, secretAccessKey } };
  };
}

/** Keeps bytes as objects in a bucket. */
export function objectBlobs(c: ObjectConfig): BlobStore {
  const http = c.http ?? fetchHttp, now = c.now ?? (() => new Date());
  const base = new URL(c.endpoint);
  const call: Call = async (method, ref, body, o) => {
    const k = await c.keys();
    if (!("keys" in k)) {
      throw new BlobError("not-connected",
        `the secret "${k.missing}" is missing`);
    }
    const path = `/${c.bucket}/${c.prefix ?? ""}${ref}`;
    const headers = signRequest({ method, host: base.host, path, body,
      region: c.region, service: "s3", at: now(), keys: k.keys,
      ...(o?.payloadHash ? { payloadHash: o.payloadHash } : {}),
      ...(o?.extra ? { extra: o.extra } : {}) });
    try {
      const r = await http({ method, url: `${base.origin}`
        + `${uriEncode(path, true)}`, headers, body });
      return { ...r, keys: k.keys };
    } catch (e) {
      throw new BlobError("unreachable", words(String((e as Error).message),
        k.keys));
    }
  };
  const refused = (r: Answer) =>
    new BlobError("refused", `the object store answered ${r.status}: `
      + words(new TextDecoder().decode(r.body), r.keys));
  return {
    kind: "object" as const,
    put: async (_client, ref, bytes) => {
      const r = await call("PUT", ref, bytes);
      if (r.status !== 200) throw refused(r);
    },
    get: async (_client, ref) => {
      const r = await call("GET", ref, new Uint8Array());
      if (r.status === 404) return null;
      if (r.status !== 200) throw refused(r);
      return r.body;
    },
    remove: async (_client, ref) => {
      const r = await call("DELETE", ref, new Uint8Array());
      if (r.status !== 204 && r.status !== 404) throw refused(r);
    },
    ...streaming(c, call, refused),
  };
}

type Answer = { status: number; body: Uint8Array; keys: SigningKeys };
type Call = (method: string, ref: string, body: Uint8Array,
  o?: { payloadHash?: string; extra?: Record<string, string> }) =>
Promise<Answer>;

/** The calls that move a file in pieces: a stream is kept on disk while
 * it is hashed, then sent from there with its length; an answer is
 * read as it comes; a move is a copy and a delete in the store; and an
 * address is signed for the browser to send to. */
function streaming(c: ObjectConfig, call: Call,
  refused: (r: Answer) => BlobError):
Pick<BlobStore, "putStream" | "getStream" | "move" | "sign"> {
  const send = c.stream ?? fetchStream, now = c.now ?? (() => new Date());
  const base = new URL(c.endpoint);
  const keyPath = (ref: string) => `/${c.bucket}/${c.prefix ?? ""}${ref}`;
  const signed = async (method: string, ref: string, hash: string) => {
    const k = await c.keys();
    if (!("keys" in k)) {
      throw new BlobError("not-connected",
        `the secret "${k.missing}" is missing`);
    }
    const headers = signRequest({ method, host: base.host,
      path: keyPath(ref), body: new Uint8Array(), payloadHash: hash,
      region: c.region, service: "s3", at: now(), keys: k.keys });
    return { url: `${base.origin}${uriEncode(keyPath(ref), true)}`,
      headers, keys: k.keys };
  };
  return {
    putStream: async (_client, ref, s) => {
      const dir = await mkdtemp(join(c.spool ?? tmpdir(), "obj-"));
      const file = join(dir, randomBytes(6).toString("hex"));
      try {
        const h = createHash("sha256");
        async function* tap() {
          for await (const p of s) { h.update(p); yield p; }
        }
        await pipeline(Readable.from(tap()), createWriteStream(file));
        const length = (await stat(file)).size;
        const g = await signed("PUT", ref, h.digest("hex"));
        const r = await send({ method: "PUT", url: g.url, length,
          headers: g.headers, body: createReadStream(file) }).catch((e) => {
          throw new BlobError("unreachable", words(String((e as Error)
            .message), g.keys));
        });
        if (r.status !== 200) throw refused({ status: r.status, keys: g.keys,
          body: await gather(r.body) });
      } finally { await rm(dir, { recursive: true, force: true }); }
    },
    getStream: async (_client, ref) => {
      const g = await signed("GET", ref, hashOfNothing);
      const r = await send({ method: "GET", url: g.url,
        headers: g.headers }).catch((e) => {
        throw new BlobError("unreachable", words(String((e as Error)
          .message), g.keys));
      });
      if (r.status === 404) return null;
      if (r.status !== 200) throw refused({ status: r.status, keys: g.keys,
        body: await gather(r.body) });
      return { stream: r.body, size: Number(r.headers["content-length"]) };
    },
    move: async (_client, from, to) => {
      const copy = `/${c.bucket}/${c.prefix ?? ""}${from}`;
      const r = await call("PUT", to, new Uint8Array(), { extra: {
        "x-amz-copy-source": uriEncode(copy, true) } });
      if (r.status !== 200 || /<Error>/.test(new TextDecoder()
        .decode(r.body))) throw refused(r);
      const d = await call("DELETE", from, new Uint8Array());
      if (d.status !== 204 && d.status !== 404) throw refused(d);
    },
    sign: async (_client, ref, ttlSeconds, size, at) => {
      const k = await c.keys();
      if (!("keys" in k)) {
        throw new BlobError("not-connected",
          `the secret "${k.missing}" is missing`);
      }
      return { url: presignPut({ origin: base.origin, host: base.host,
        path: keyPath(ref), length: size, region: c.region,
        at: at ?? now(), ttlSeconds, keys: k.keys }), headers: {} };
    },
  };
}

const hashOfNothing = createHash("sha256").update("").digest("hex");

/** A small answer, gathered. */
async function gather(s: AsyncIterable<Uint8Array>): Promise<Uint8Array> {
  const got: Uint8Array[] = [];
  let n = 0;
  for await (const p of s) { got.push(p); n += p.length; if (n > 4096) break; }
  return Buffer.concat(got);
}

/** What a provider said, shortened, with no key in it. */
function words(text: string, keys: SigningKeys): string {
  let t = text.slice(0, 300);
  for (const secret of [keys.accessKeyId, keys.secretAccessKey,
    keys.sessionToken]) {
    if (secret) t = t.split(secret).join("[key]");
  }
  return t;
}
