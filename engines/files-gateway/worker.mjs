// mf-files: a signed-address gateway in front of one private R2
// bucket. POST /sign (bearer token) returns an address; GET and PUT
// /o/<key>?exp=&sig= check the signature and stream the object. POST
// /delete (bearer token) removes one.
const enc = new TextEncoder();
const MAX_TTL = 7200;
const MAX_BYTES = 4 * 1024 ** 3;
const KEY_OK = /^[A-Za-z0-9._\-/]{1,300}$/;

const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { "content-type": "application/json" } });
const hex = (b) => [...new Uint8Array(b)].map((x) =>
  x.toString(16).padStart(2, "0")).join("");

export const keyOk = (k) => typeof k === "string" && KEY_OK.test(k)
  && !k.startsWith("/") && !k.includes("..") && !k.includes("//");

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

export async function sign(secret, key, method, exp) {
  const k = await hmacKey(secret);
  const mac = await crypto.subtle.sign("HMAC", k,
    enc.encode(`${method}\n${key}\n${exp}`));
  return hex(mac);
}

export async function sha256(s) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}

async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map((s) =>
    crypto.subtle.digest("SHA-256", enc.encode(s))));
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= (u[i] ?? 0) ^ (v[i] ?? 0);
  return d === 0;
}

/** The refusal of a call without the token, or null. */
async function barred(req, env) {
  if (!env.TOKEN_SHA256 || !env.SIGNING_KEY) return json(
    { error: "not configured" }, 503);
  const given = (req.headers.get("authorization") ?? "")
    .replace(/^Bearer /, "");
  if (!given || !(await same(await sha256(given), env.TOKEN_SHA256)))
    return json(
    { error: "unauthorised" }, 401);
  return null;
}

async function handleDelete(req, env) {
  const no = await barred(req, env);
  if (no) return no;
  let b;
  try { b = await req.json(); } catch {
    return json({ error: "bad json" }, 400);
  }
  if (!keyOk(b?.key)) return json({ error: "bad key" }, 400);
  await env.BUCKET.delete(b.key);
  return json({ ok: true, key: b.key });
}

async function handleSign(req, env, now) {
  const no = await barred(req, env);
  if (no) return no;
  let b;
  try { b = await req.json(); } catch {
    return json({ error: "bad json" }, 400);
  }
  const ttl = b?.ttlSeconds ?? 3600;
  if (!keyOk(b?.key)) return json({ error: "bad key" }, 400);
  if (b.method !== "GET" && b.method !== "PUT") return json(
    { error: "method must be GET or PUT" }, 400);
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > MAX_TTL) return json(
    { error: `ttlSeconds must be 1 to ${MAX_TTL}` }, 400);
  const exp = Math.floor(now() / 1000) + ttl;
  const sig = await sign(env.SIGNING_KEY, b.key, b.method, exp);
  const origin = new URL(req.url).origin;
  return json({ url: `${origin}/o/${b.key}?exp=${exp}&sig=${sig}`,
    expires: exp });
}

async function handleObject(req, env, now) {
  const u = new URL(req.url);
  let key;
  try { key = decodeURIComponent(u.pathname.slice(3)); } catch {
    return json({ error: "bad address" }, 400);
  }
  if (!env.SIGNING_KEY) return json({ error: "not configured" }, 503);
  const exp = Number(u.searchParams.get("exp"));
  const sig = u.searchParams.get("sig") ?? "";
  if (req.method !== "GET" && req.method !== "PUT") return json(
    { error: "method not allowed" }, 405);
  if (!keyOk(key) || !Number.isInteger(exp)) return json(
    { error: "bad address" }, 400);
  if (exp * 1000 < now()) return json({ error: "expired" }, 403);
  const want = await sign(env.SIGNING_KEY, key, req.method, exp);
  if (!(await same(sig, want))) return json({ error: "bad signature" }, 403);
  return req.method === "GET" ? get(env, key) : put(req, env, key);
}

async function get(env, key) {
  const o = await env.BUCKET.get(key);
  if (!o) return json({ error: "not found" }, 404);
  return new Response(o.body, { headers: { "content-length":
    String(o.size), "content-type": "application/octet-stream" } });
}

async function put(req, env, key) {
  const given = req.headers.get("content-length");
  const len = Number(given);
  // no length with a body: an unsized stream, chunked or HTTP/2
  const unsized = given === null
    && (!!req.body || req.headers.has("transfer-encoding"));
  if (unsized || !Number.isInteger(len) || len < 0) return json(
    { error: "content-length required" }, 411);
  if (len > MAX_BYTES) return json({ error: "too large" }, 413);
  await env.BUCKET.put(key, req.body);
  return json({ ok: true, key });
}

export default {
  async fetch(req, env, _ctx, now = Date.now) {
    const p = new URL(req.url).pathname;
    if (p === "/sign" && req.method === "POST")
      return handleSign(req, env, now);
    if (p === "/delete" && req.method === "POST")
      return handleDelete(req, env);
    if (p.startsWith("/o/")) return handleObject(req, env, now);
    return json({ error: "not found" }, 404);
  },
};
