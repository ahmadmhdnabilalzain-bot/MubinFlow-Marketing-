// Checks one captured webhook delivery the way a senior would: HMAC
// over "timestamp.rawbody", compared in constant time, with a replay
// window. Usage: node webhook-check.mjs <secret> <timestamp> <hex-sig>
// <body-file> [toleranceSeconds=300] [nowSeconds]. Exit 0 valid, 1 not,
// 2 bad input. Reads the raw bytes of the file: never a re-built JSON.
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function sign(secret, timestamp, body) {
  return createHmac("sha256", secret)
    .update(`${timestamp}.`)
    .update(body)
    .digest("hex");
}

export function verify({ secret, timestamp, signature, body,
  tolerance = 300, now = Math.floor(Date.now() / 1000) }) {
  const ts = Number(timestamp);
  if (!secret || !Number.isInteger(ts)) {
    return { ok: false, reason: "bad input" };
  }
  if (Math.abs(now - ts) > tolerance) {
    return { ok: false, reason: "stale timestamp (replay window)" };
  }
  const want = Buffer.from(sign(secret, timestamp, body), "hex");
  const got = Buffer.from(String(signature ?? ""), "hex");
  if (got.length !== want.length) {
    return { ok: false, reason: "signature wrong length" };
  }
  return timingSafeEqual(want, got)
    ? { ok: true, reason: "signature matches raw body" }
    : { ok: false, reason: "signature mismatch (check raw bytes)" };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [secret, timestamp, signature, file, tol, now] =
    process.argv.slice(2);
  if (!file) {
    console.error("usage: webhook-check.mjs secret ts sig file [tol] [now]");
    process.exit(2);
  }
  const r = verify({
    secret, timestamp, signature, body: readFileSync(file),
    tolerance: tol ? Number(tol) : 300,
    now: now ? Number(now) : undefined,
  });
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : r.reason === "bad input" ? 2 : 1);
}
