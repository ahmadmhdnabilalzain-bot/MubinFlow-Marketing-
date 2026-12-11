// The Files API route at the real 14 MB threshold, against the
// recorded seam only: start, upload and finalise, wait until ACTIVE,
// ask, delete. No call is made to Google.
import { describe, expect, it } from "vitest";
import { gemini, type Film } from "../src/gemini";
import { INLINE_MAX_BYTES } from "../src/source";
import type { HttpReply, HttpRequest } from "../src/http";
import { ok, raw, scripted } from "./kit";

const G = "https://generativelanguage.googleapis.com";
const film = (n: number): Film => ({ kind: "bytes", mime: "video/mp4",
  bytes: new Uint8Array(n) });
const noSleep = async () => undefined;

/** The provider as its page describes it; PROCESSING `wait` times. */
function provider(wait: number, final = "ACTIVE") {
  let polls = 0;
  return (r: HttpRequest): HttpReply => {
    if (r.method === "DELETE") return raw(200);
    if (r.method === "GET") {
      polls += 1;
      return raw(200, JSON.stringify(
        { state: polls > wait ? final : "PROCESSING" }));
    }
    if (r.url.endsWith("/upload/v1beta/files")) {
      return { status: 200, text: "{}", headers: { "x-goog-upload-url":
        `${G}/upload/v1beta/files?upload_id=u9` } };
    }
    if (r.url.includes("upload_id=u9")) return raw(200, JSON.stringify(
      { file: { uri: `${G}/v1beta/files/f9`, name: "files/f9" } }));
    return ok("a film of a shop");
  };
}

describe("a local file over 14 MB goes through the Files API", () => {
  it("uploads resumably, waits until active, asks, deletes", async () => {
    const s = scripted(provider(2));
    const g = gemini(s, async () => "k", noSleep);
    const n = INLINE_MAX_BYTES + 1;
    const said = await g.say(film(n), "m", "describe");
    expect(said).toMatchObject({ ok: true, text: "a film of a shop" });
    const h = (i: number) => s.seen[i]!.headers;
    expect(h(0)["X-Goog-Upload-Protocol"]).toBe("resumable");
    expect(h(0)["X-Goog-Upload-Command"]).toBe("start");
    expect(h(0)["X-Goog-Upload-Header-Content-Length"]).toBe(String(n));
    expect(h(1)["X-Goog-Upload-Command"]).toBe("upload, finalize");
    expect(h(1)["X-Goog-Upload-Offset"]).toBe("0");
    const kinds = s.seen.map((r) => r.method);
    expect(kinds).toEqual(["POST", "POST", "GET", "GET", "GET", "POST",
      "DELETE"]);
    const ask = JSON.parse(s.seen[5]!.body as string);
    expect(ask.input[0]).toEqual({ type: "video",
      uri: `${G}/v1beta/files/f9`, mime_type: "video/mp4" });
    expect(s.seen[6]!.url).toBe(`${G}/v1beta/files/f9`);
  });
  it("keeps exactly 14 MB inline, with no upload", async () => {
    const s = scripted(() => ok("fine"));
    const g = gemini(s, async () => "k", noSleep);
    expect((await g.say(film(INLINE_MAX_BYTES), "m", "d")).ok).toBe(true);
    expect(s.seen).toHaveLength(1);
    expect(s.seen[0]!.url).toBe(`${G}/v1beta/interactions`);
  });
  it("stops, and still deletes, when processing fails", async () => {
    const s = scripted(provider(1, "FAILED"));
    const g = gemini(s, async () => "k", noSleep);
    const said = await g.say(film(INLINE_MAX_BYTES + 1), "m", "d");
    expect(said).toEqual({ ok: false,
      why: "the provider could not process the file" });
    expect(s.seen.at(-1)!.method).toBe("DELETE");
    expect(s.seen.some((r) => r.url.endsWith("/interactions")))
      .toBe(false);
  });
  it("refuses a refused start without asking", async () => {
    const s = scripted(raw(403));
    const g = gemini(s, async () => "k", noSleep);
    const said = await g.say(film(INLINE_MAX_BYTES + 1), "m", "d");
    expect(said).toEqual({ ok: false, why: "upload refused (403)" });
    expect(s.seen).toHaveLength(1);
  });
});
