import { createDecipheriv, createECDH, createPublicKey, hkdfSync,
  randomBytes, verify } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { Agent, createServer, type Server } from "node:https";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fresh, notifyStore, notify, subId, webPushPort,
  notificationFor, type WebSub } from "../src";

// LEDGER 4kg, 4qu, 4rv: the real web-push sender, over real TLS, to a
// real local push endpoint that does what a browser vendor's service
// does and what a browser does: checks the VAPID signature, decrypts the
// message with the subscription's private key. Throwaway keys are made
// here and nowhere else; nothing is committed.
type Got = { headers: Record<string, string | string[] | undefined>;
  body: Buffer };
const got: Got[] = [];
let server: Server, base = "", agent: Agent, status = 201;

beforeAll(async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "wp-"));
  const key = path.join(dir, "k.pem"), crt = path.join(dir, "c.pem");
  const r = spawnSync("openssl", ["req", "-x509", "-newkey", "rsa:2048",
    "-nodes", "-keyout", key, "-out", crt, "-days", "1", "-subj",
    "/CN=localhost", "-addext", "subjectAltName=DNS:localhost"]);
  if (r.status !== 0) throw new Error("openssl is needed for this test");
  server = createServer({ key: readFileSync(key), cert: readFileSync(crt) },
    (req, res) => {
      const parts: Buffer[] = [];
      req.on("data", (c) => parts.push(c));
      req.on("end", () => {
        got.push({ headers: req.headers, body: Buffer.concat(parts) });
        res.statusCode = status; res.end();
      });
    });
  await new Promise<void>((ok) => server.listen(0, "localhost", ok));
  base = `https://localhost:${(server.address() as { port: number }).port}`;
  agent = new Agent({ ca: readFileSync(crt) });
});
afterAll(() => { server?.close(); });
/** The sender aimed at the local push service of this test. */
const LOCAL = () => ({ agent, allowLocal: true });

/** A browser's subscription: a P-256 key pair and a 16-byte secret. */
function browser(n: number) {
  const e = createECDH("prime256v1"); e.generateKeys();
  const auth = randomBytes(16);
  const sub: WebSub = { id: subId("a", `${n}`), client: "a", user: "u",
    lang: "ar", createdAt: "2026-12-20T08:00:00Z", kind: "web",
    endpoint: `${base}/push/${n}`, keys: {
      p256dh: e.getPublicKey().toString("base64url"),
      auth: auth.toString("base64url") } };
  return { e, auth, sub };
}

/** RFC 8291, aes128gcm: what a browser does with a push. */
function decrypt(body: Buffer, ua: ReturnType<typeof browser>) {
  const salt = body.subarray(0, 16), idlen = body[20]!;
  const asPub = body.subarray(21, 21 + idlen);
  const data = body.subarray(21 + idlen);
  const info = Buffer.concat([Buffer.from("WebPush: info\0"),
    ua.e.getPublicKey(), asPub]);
  const ikm = Buffer.from(hkdfSync("sha256", ua.e.computeSecret(asPub),
    ua.auth, info, 32));
  const cek = Buffer.from(hkdfSync("sha256", ikm, salt,
    "Content-Encoding: aes128gcm\0", 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt,
    "Content-Encoding: nonce\0", 12));
  const d = createDecipheriv("aes-128-gcm", cek, nonce);
  d.setAuthTag(data.subarray(data.length - 16));
  const plain = Buffer.concat([d.update(data.subarray(0,
    data.length - 16)), d.final()]);
  return plain.subarray(0, plain.lastIndexOf(2)).toString("utf8");
}

/** Checks the VAPID JWT against the public key, as a push service does. */
function vapidOk(auth: string, publicKey: string, audience: string) {
  const m = /^vapid t=([^,]+), k=(.+)$/.exec(auth);
  if (!m) return "not a vapid header";
  const [h, p, sig] = m[1]!.split(".") as [string, string, string];
  const raw = Buffer.from(publicKey, "base64url");
  const pub = createPublicKey({ key: { kty: "EC", crv: "P-256",
    x: raw.subarray(1, 33).toString("base64url"),
    y: raw.subarray(33, 65).toString("base64url") }, format: "jwk" });
  const signed = verify("sha256", Buffer.from(`${h}.${p}`), { key: pub,
    dsaEncoding: "ieee-p1363" }, Buffer.from(sig, "base64url"));
  const c = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
  if (!signed) return "bad signature";
  if (c.aud !== audience) return `aud ${c.aud}`;
  if (c.exp * 1000 < Date.now()) return "expired";
  return m[2] === publicKey ? "ok" : "k does not match";
}

describe("web push, end to end over TLS to a local endpoint", () => {
  it("signs with the VAPID key, encrypts for the browser, and the"
    + " browser reads it", async () => {
    const keys = fresh();
    const vapid = { ...keys, subject: "https://example.invalid" };
    const ua = browser(1);
    const store = notifyStore();
    await store.addSub(ua.sub);
    status = 201; got.length = 0;
    const out = await notify({ store, port: webPushPort(vapid, LOCAL()),
      base: "/marketing", now: () => new Date("2026-12-20T08:00:00Z") },
    { client: "a", kind: "concepts-ready", ref: "C-0001-J001" });
    expect(out.pushed).toBe(1);
    expect(got).toHaveLength(1);
    const g = got[0]!;
    expect(g.headers["content-encoding"]).toBe("aes128gcm");
    expect(g.headers["ttl"]).toBe("86400");
    expect(vapidOk(String(g.headers["authorization"]), keys.publicKey,
      base)).toBe("ok");
    const msg = JSON.parse(decrypt(g.body, ua));
    console.log(`[web-push] decrypted by the browser: ${JSON.stringify(msg)}`);
    expect(msg).toMatchObject({ kind: "concepts-ready", lang: "ar",
      url: "/marketing/client/job/C-0001-J001/concepts" });
    // 4me: the store gives the Arabic only once its gate record is
    // filed, English until then; the push carries what the store gives.
    expect(msg.title).toBe(
      notificationFor("concepts-ready", "ar").title);
  });
  it("a push signed with another key does not verify", async () => {
    const mine = fresh(), other = fresh();
    got.length = 0; status = 201;
    const ua = browser(2);
    await webPushPort({ ...other, subject: "https://example.invalid" },
      LOCAL()).send(ua.sub, { title: "t", body: "b", url: "/",
      tag: "x", kind: "reminder", lang: "en" });
    expect(vapidOk(String(got[0]!.headers["authorization"]),
      mine.publicKey, base)).not.toBe("ok");
  });
  it("answers 'gone' for 404/410 and drops the device; 'failed' for 500",
    async () => {
      const vapid = { ...fresh(), subject: "https://example.invalid" };
      const port = webPushPort(vapid, LOCAL());
      const msg = { title: "t", body: "b", url: "/", tag: "x",
        kind: "reminder" as const, lang: "en" as const };
      const ua = browser(3);
      status = 410;
      expect(await port.send(ua.sub, msg)).toBe("gone");
      status = 500;
      expect(await port.send(ua.sub, msg)).toBe("failed");
      const store = notifyStore();
      await store.addSub(ua.sub);
      status = 404;
      await notify({ store, port, now: () => new Date(
        "2026-12-20T08:00:00Z") }, { client: "a", kind: "reminder" });
      expect(await store.subsOf("a")).toEqual([]);
      status = 201;
    });
  it("holds the push at night and sends it at 08:00, for real",
    async () => {
      const vapid = { ...fresh(), subject: "https://example.invalid" };
      const ua = browser(4);
      const store = notifyStore(); await store.addSub(ua.sub);
      got.length = 0; status = 201;
      let at = new Date("2026-12-20T23:00:00Z"); // 03:00 in the Gulf
      const d = { store, port: webPushPort(vapid, LOCAL()),
        now: () => at };
      const { releaseHeld } = await import("../src");
      expect((await notify(d, { client: "a", kind: "reminder" })).held)
        .toBe(true);
      expect(got).toHaveLength(0);
      at = new Date("2026-12-21T04:05:00Z"); // 08:05
      expect(await releaseHeld(d)).toBe(1);
      expect(got).toHaveLength(1);
      expect(JSON.parse(decrypt(got[0]!.body, ua)).kind).toBe("reminder");
    });
});
