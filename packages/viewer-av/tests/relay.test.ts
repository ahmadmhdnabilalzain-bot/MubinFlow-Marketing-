// The Gemini relay against the scripted seam: every address goes to
// the relay, no key is read or sent by us; unset, the calls go to
// Google as before. No call is made to Google.
import { describe, expect, it } from "vitest";
import { geminiRelay, viaRelay } from "../src";
import { gemini } from "../src/gemini";
import type { Film } from "../src/gemini";
import type { HttpRequest, HttpReply } from "../src/http";
import { ok, raw, scripted } from "./kit";

const RELAY = "https://relay.example.test";
const G = "https://generativelanguage.googleapis.com";
const FILM: Film = { kind: "bytes", bytes: new Uint8Array([1, 2, 3]),
  mime: "video/mp4" };
const noSleep = async () => undefined;

/** A film over the inline limit of 1 byte goes through Files: upload,
 * wait, ask, delete. */
const files = (r: HttpRequest): HttpReply | undefined => {
  if (r.url.includes("/upload/v1beta/files") && !r.url.includes("upload_id")
    && r.headers["X-Goog-Upload-Command"] === "start") {
    return { status: 200, headers: { "x-goog-upload-url":
      `${G}/upload/v1beta/files?upload_id=u1` }, text: "{}" };
  }
  if (r.url.includes("upload_id=u1")) return raw(200, JSON.stringify(
    { file: { uri: `${G}/v1beta/files/f1`, name: "files/f1" } }));
  if (r.method === "GET") return raw(200, JSON.stringify(
    { state: "ACTIVE" }));
  if (r.method === "DELETE") return raw(200);
  return undefined;
};

describe("viaRelay and geminiRelay", () => {
  it("keeps the Google host, the path and the query", () => {
    expect(viaRelay(RELAY, `${G}/upload/v1beta/files?upload_id=u1`))
      .toBe(`${RELAY}/generativelanguage.googleapis.com/upload/v1beta/`
        + "files?upload_id=u1");
  });
  it("reads MARKETING_GEMINI_RELAY, unset or trimmed, else refuses", () => {
    expect(geminiRelay({})).toBeUndefined();
    expect(geminiRelay({ MARKETING_GEMINI_RELAY: `${RELAY}/` }))
      .toBe(RELAY);
    expect(() => geminiRelay({ MARKETING_GEMINI_RELAY: "http://x.test" }))
      .toThrow("MARKETING_GEMINI_RELAY");
  });
});

describe("the Gemini adapter with a relay", () => {
  it("asks through the relay with no key read or sent", async () => {
    let opened = 0;
    const s = scripted(() => ok("a film of a shop"));
    const g = gemini(s, async () => { opened += 1; return "k"; },
      noSleep, 1_000_000, RELAY);
    const said = await g.say(FILM, "m", "describe", undefined);
    expect(said).toEqual({ ok: true, text: "a film of a shop" });
    expect(opened).toBe(0);
    expect(s.seen).toHaveLength(1);
    const r = s.seen[0]!;
    expect(r.url).toBe(`${RELAY}/generativelanguage.googleapis.com`
      + "/v1beta/interactions");
    expect(Object.keys(r.headers).map((h) => h.toLowerCase()))
      .not.toContain("x-goog-api-key");
  });
  it("sends the Files steps through the relay too", async () => {
    const s = scripted((r) => files(r) ?? ok("a film of a shop"));
    const g = gemini(s, async () => "k", noSleep, 1, RELAY);
    expect((await g.say(FILM, "m", "describe", undefined)).ok).toBe(true);
    for (const r of s.seen) {
      expect(r.url.startsWith(RELAY + "/generativelanguage.googleapis"
        + ".com/")).toBe(true);
      expect(Object.keys(r.headers).map((h) => h.toLowerCase()))
        .not.toContain("x-goog-api-key");
    }
    expect(s.seen.some((r) => r.url.includes("upload_id=u1"))).toBe(true);
  });
  it("without a relay: the key goes in the header to Google", async () => {
    const s = scripted(() => ok("a film of a shop"));
    const g = gemini(s, async () => "key-1", noSleep, 1_000_000);
    await g.say(FILM, "m", "describe", undefined);
    expect(s.seen[0]!.url).toBe(`${G}/v1beta/interactions`);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe("key-1");
  });
  it("without a relay and no key: refused as before", async () => {
    const s = scripted(() => ok("never"));
    const g = gemini(s, async () => null, noSleep, 1_000_000);
    const said = await g.say(FILM, "m", "describe", undefined);
    expect(said).toEqual({ ok: false, why: "no key for the provider" });
    expect(s.seen).toHaveLength(0);
  });
});
