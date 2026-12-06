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
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { BlobError, type BlobStore } from "./blobs";
import { signRequest, uriEncode, type SigningKeys } from "./sigv4";

/** One request, and what came back. */
export type HttpRequest = { method: string; url: string;
  headers: Record<string, string>; body: Uint8Array };
/** The seam to the network. */
export type Http = (req: HttpRequest) =>
Promise<{ status: number; body: Uint8Array }>;

/** Gives the keys, or the name of the secret that is missing. */
export type KeySource = () => Promise<
{ keys: SigningKeys } | { missing: string }>;

/** What the object form is given. */
export type ObjectConfig = {
  /** For example `https://s3.eu-west-1.amazonaws.com`. */
  endpoint: string; region: string; bucket: string; prefix?: string;
  keys: KeySource; http?: Http; now?: () => Date;
};

/** The default seam: the platform's `fetch`. */
export const fetchHttp: Http = async (req) => {
  const r = await fetch(req.url, { method: req.method,
    headers: req.headers, ...(req.method === "PUT"
      ? { body: req.body as BodyInit } : {}) });
  return { status: r.status, body: new Uint8Array(await r.arrayBuffer()) };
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
  const call = async (method: string, ref: string, body: Uint8Array) => {
    const k = await c.keys();
    if (!("keys" in k)) {
      throw new BlobError("not-connected",
        `the secret "${k.missing}" is missing`);
    }
    const path = `/${c.bucket}/${c.prefix ?? ""}${ref}`;
    const headers = signRequest({ method, host: base.host, path, body,
      region: c.region, service: "s3", at: now(), keys: k.keys });
    try {
      const r = await http({ method, url: `${base.origin}`
        + `${uriEncode(path, true)}`, headers, body });
      return { ...r, keys: k.keys };
    } catch (e) {
      throw new BlobError("unreachable", words(String((e as Error).message),
        k.keys));
    }
  };
  type Answer = { status: number; body: Uint8Array; keys: SigningKeys };
  const refused = (r: Answer) =>
    new BlobError("refused", `the object store answered ${r.status}: `
      + words(new TextDecoder().decode(r.body), r.keys));
  return {
    kind: "object",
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
  };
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
