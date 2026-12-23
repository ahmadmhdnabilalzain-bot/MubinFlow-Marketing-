// The object form of the bytes: the Files contract on it, with a
// scripted store; the signing; and the refusals.
import { describe, expect, it } from "vitest";
import { createHash, createHmac } from "node:crypto";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  filesContract,
} from "../../marketing/tests/marketing/contracts/small";
import {
  keysFromSecrets, objectBlobs, openPgHost, signRequest, signingKey,
  uriEncode, type KeySource,
} from "../src";
import { freshDb } from "./kit";
import { scriptedS3 } from "./s3-seam";

const KEYS = { accessKeyId: "AKIATESTONLY00000000",
  secretAccessKey: "test-only-secret-never-real" };
const keys: KeySource = async () => ({ keys: KEYS });
const cfg = { endpoint: "https://s3.example.invalid", region: "eu-west-1",
  bucket: "demo-bucket", prefix: "marketing/",
  now: () => new Date("2026-12-06T09:00:00.000Z") };

async function hostOver(s: ReturnType<typeof scriptedS3>,
  k: KeySource = keys) {
  const blobs = objectBlobs({ ...cfg, keys: k, http: s.http,
    stream: s.stream });
  const r = await openPgHost(await freshDb(), { blobs });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

filesContract(async () => {
  const s = scriptedS3();
  const host = await hostOver(s);
  // The browser sends to the signed address: straight to the store.
  const send = async (a: { url: string }, bytes: Uint8Array) => {
    expect(a.url).toContain("X-Amz-Signature=");
    expect(a.url).not.toContain(KEYS.secretAccessKey);
    s.objects.set(new URL(a.url).pathname, bytes);
  };
  return { files: host.ports.files, clock: host.ports.clock, send };
});

describe("the object form", () => {
  it("signs every request, with the key in a header only", async () => {
    const s = scriptedS3();
    const host = await hostOver(s);
    const put = await host.ports.files.put("demo-bakery", { purpose:
      "logo", bytes: new Uint8Array([1, 2, 3]), extension: "png" });
    expect(put.ok).toBe(true);
    await host.ports.files.read("demo-bakery", (put as any).ref);
    expect(s.seen.map((r) => r.method)).toEqual(["PUT", "GET"]);
    for (const r of s.seen) {
      expect(r.url).not.toContain(KEYS.accessKeyId);
      expect(r.url).not.toContain(KEYS.secretAccessKey);
      expect(r.url).not.toContain("Signature");
      expect(r.headers.authorization).toMatch(new RegExp(
        "^AWS4-HMAC-SHA256 Credential="
        + "AKIATESTONLY00000000/20261206/eu-west-1/s3/aws4_request, "
        + "SignedHeaders=host;x-amz-content-sha256;x-amz-date, "
        + "Signature=[0-9a-f]{64}$"));
      expect(r.path.startsWith("/demo-bucket/marketing/demo-bakery/"))
        .toBe(true);
    }
    const sent = Buffer.from(s.seen[0]!.body ?? []).toString();
    expect(sent.length).toBeGreaterThan(0);
    expect(sent).not.toContain(KEYS.accessKeyId);
    expect(sent).not.toContain(KEYS.secretAccessKey);
  });
  it("derives the signing key as the public page does", () => {
    // The worked example of the signing-key steps (IAM, 2015-08-30).
    const k = signingKey("wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY",
      "20150830", "us-east-1", "iam");
    expect(k.toString("hex")).toBe("c4afb1cc5771d871763a393e44b70357"
      + "1b55cc28424d1a5e86da6ed3c154a4b9");
  });
  it("signs the canonical request it describes", () => {
    const at = new Date("2013-05-24T00:00:00.000Z");
    const h = signRequest({ method: "GET", host: "s3.amazonaws.com",
      path: "/examplebucket/test.txt", body: new Uint8Array(),
      region: "us-east-1", service: "s3", at, keys: KEYS });
    const empty = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495"
      + "991b7852b855";
    expect(h["x-amz-content-sha256"]).toBe(empty);
    expect(h["x-amz-date"]).toBe("20130524T000000Z");
    const canonical = ["GET", "/examplebucket/test.txt", "",
      `host:s3.amazonaws.com`, `x-amz-content-sha256:${empty}`,
      "x-amz-date:20130524T000000Z", "", "host;x-amz-content-sha256;"
      + "x-amz-date", empty].join("\n");
    const hash = createHash("sha256")
      .update(canonical).digest("hex");
    const sts = ["AWS4-HMAC-SHA256", "20130524T000000Z",
      "20130524/us-east-1/s3/aws4_request", hash].join("\n");
    const sig = createHmac("sha256", signingKey(KEYS.secretAccessKey,
      "20130524", "us-east-1", "s3")).update(sts).digest("hex");
    expect(h.authorization).toContain(`Signature=${sig}`);
  });
  it("encodes as the page says", () => {
    expect(uriEncode("a b/c~d", true)).toBe("a%20b/c~d");
    expect(uriEncode("a/b")).toBe("a%2Fb");
  });
  it("refuses with the missing secret's name when there is no key",
    async () => {
      const s = scriptedS3();
      const host = await hostOver(s, async () =>
        ({ missing: "object-store-key" }));
      const r = await host.ports.files.put("demo-bakery", { purpose:
        "logo", bytes: new Uint8Array([1]) });
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      expect((r as any).message).toContain("not-connected");
      expect((r as any).message).toContain("object-store-key");
      expect(s.seen).toHaveLength(0);
    });
  it("passes the provider's words on as data, with no key in them",
    async () => {
      const s = scriptedS3(() => ({ status: 403, body: new TextEncoder()
        .encode(`<Error>bad AWSAccessKeyId ${KEYS.accessKeyId}</Error>`) }));
      const host = await hostOver(s);
      const r: any = await host.ports.files.put("demo-bakery", { purpose:
        "logo", bytes: new Uint8Array([1]) });
      expect(r.ok).toBe(false);
      expect(r.message).toContain("403");
      expect(r.message).toContain("[key]");
      expect(r.message).not.toContain(KEYS.accessKeyId);
    });
  it("reads a key through the Secrets port", async () => {
    const mem = marketingMemoryHost();
    const m: any = marketingMintCapabilities({}, ["object-store"]);
    const id: any = await mem.ports.secrets.seal("operator",
      { purpose: "object-store", value: KEYS.accessKeyId });
    const sec: any = await mem.ports.secrets.seal("operator",
      { purpose: "object-store", value: KEYS.secretAccessKey });
    const source = keysFromSecrets({ secrets: mem.ports.secrets,
      cap: m.capabilities.adapter, holder: "operator",
      id: { name: "object-store-id", ref: id.ref },
      secret: { name: "object-store-secret", ref: sec.ref } });
    expect(await source()).toEqual({ keys: KEYS });
    const none = keysFromSecrets({ secrets: mem.ports.secrets,
      cap: m.capabilities.adapter, holder: "operator",
      id: { name: "object-store-id", ref: id.ref },
      secret: { name: "object-store-secret" } });
    expect(await none()).toEqual({ missing: "object-store-secret" });
  });
});
