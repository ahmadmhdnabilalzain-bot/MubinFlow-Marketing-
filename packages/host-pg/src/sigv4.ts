// Request signing for the S3 interface, written from AWS's public
// pages, read on 2026-12-06:
//   https://docs.aws.amazon.com/IAM/latest/UserGuide/create-signed-request.html
//     (canonical request, string to sign, signing key, Authorization)
//   https://docs.aws.amazon.com/AmazonS3/latest/userguide/VirtualHosting.html
//     (path-style addresses: /bucket/key)
// The key never goes in an address: the signature goes in the
// `Authorization` header (`AWS4-HMAC-SHA256 Credential=..`), and the
// payload's SHA-256 in `x-amz-content-sha256`.
import { createHash, createHmac } from "node:crypto";

/** The keys a signature is made from. */
export type SigningKeys = {
  accessKeyId: string; secretAccessKey: string; sessionToken?: string;
};

const hex = (b: Uint8Array | string) =>
  createHash("sha256").update(b).digest("hex");
const hmac = (key: string | Buffer, data: string) =>
  createHmac("sha256", key).update(data).digest();

/** AWS's UriEncode: every byte but A-Z a-z 0-9 - . _ ~ is %XX, in
 * upper case; `/` is kept only where it separates a key's parts. */
export function uriEncode(s: string, keepSlash = false): string {
  let out = "";
  for (const byte of Buffer.from(s, "utf8")) {
    const ch = String.fromCharCode(byte);
    out += /[A-Za-z0-9\-._~]/.test(ch) || (keepSlash && ch === "/")
      ? ch : `%${byte.toString(16).toUpperCase().padStart(2, "0")}`;
  }
  return out;
}

/** The key a day's, a Region's and a service's signatures use. */
export function signingKey(secret: string, day: string, region: string,
  service: string): Buffer {
  let k = hmac(`AWS4${secret}`, day);
  for (const part of [region, service, "aws4_request"]) k = hmac(k, part);
  return k;
}

/** The headers that sign a request with no query string. `payloadHash`
 * stands for the body's SHA-256 when the body is too large to hold
 * (a file is hashed in pieces); `extra` are further headers to sign
 * (lower case names), such as `x-amz-copy-source`. */
export function signRequest(r: {
  method: string; host: string; path: string; body: Uint8Array;
  region: string; service: string; at: Date; keys: SigningKeys;
  payloadHash?: string; extra?: Record<string, string>;
}): Record<string, string> {
  const stamp = r.at.toISOString().replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const day = stamp.slice(0, 8);
  const payload = r.payloadHash ?? hex(r.body);
  const sign: Record<string, string> = { ...r.extra, host: r.host,
    "x-amz-content-sha256": payload, "x-amz-date": stamp };
  if (r.keys.sessionToken) {
    sign["x-amz-security-token"] = r.keys.sessionToken;
  }
  const names = Object.keys(sign).sort();
  const canonical = [r.method, uriEncode(r.path, true), "",
    ...names.map((n) => `${n}:${sign[n]!.trim()}`), "", names.join(";"),
    payload].join("\n");
  const scope = `${day}/${r.region}/${r.service}/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", stamp, scope, hex(canonical)]
    .join("\n");
  const k = signingKey(r.keys.secretAccessKey, day, r.region, r.service);
  const signature = createHmac("sha256", k).update(toSign).digest("hex");
  const { host: _host, ...send } = sign;
  return { ...send, authorization: `AWS4-HMAC-SHA256 Credential=`
    + `${r.keys.accessKeyId}/${scope}, SignedHeaders=${names.join(";")}, `
    + `Signature=${signature}` };
}

/** A signed address for one PUT, made to be handed to a browser (query
 * signing; the payload is not signed, and `content-length` is, so the
 * store takes only a file of exactly the size asked for). The secret
 * key is in no part of it; the access key's id is, as the scheme
 * requires. */
export function presignPut(r: {
  origin: string; host: string; path: string; length: number;
  region: string; at: Date; ttlSeconds: number; keys: SigningKeys;
}): string {
  const stamp = r.at.toISOString().replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const day = stamp.slice(0, 8);
  const scope = `${day}/${r.region}/s3/aws4_request`;
  const headers = "content-length;host";
  const q: Record<string, string> = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${r.keys.accessKeyId}/${scope}`,
    "X-Amz-Date": stamp, "X-Amz-Expires": String(r.ttlSeconds),
    "X-Amz-SignedHeaders": headers };
  if (r.keys.sessionToken) q["X-Amz-Security-Token"] = r.keys.sessionToken;
  const query = Object.keys(q).sort()
    .map((k) => `${uriEncode(k)}=${uriEncode(q[k]!)}`).join("&");
  const canonical = ["PUT", uriEncode(r.path, true), query,
    `content-length:${r.length}`, `host:${r.host}`, "", headers,
    "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", stamp, scope, hex(canonical)]
    .join("\n");
  const k = signingKey(r.keys.secretAccessKey, day, r.region, "s3");
  const signature = createHmac("sha256", k).update(toSign).digest("hex");
  return `${r.origin}${uriEncode(r.path, true)}?${query}`
    + `&X-Amz-Signature=${signature}`;
}
