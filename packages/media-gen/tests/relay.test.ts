// The Google adapters through the Gemini relay, against the scripted
// seam: the address is the relay's, no key is opened or sent here.
// Unset, the calls go to Google with the key in its header, as before.
// No call is made to Google.
import { describe, expect, it } from "vitest";
import { b64, CLIENT, imageAnswer, json, MP4, rig, scripted, sheet,
  request } from "./kit";

const RELAY = "https://relay.example.test";
const G = "https://generativelanguage.googleapis.com/v1beta/interactions";
const film = () => json(200, { id: "v1_f", status: "completed",
  model: "gemini-omni-1.2-flash", steps: [{ type: "model_output",
  content: [{ type: "video", mime_type: "video/mp4", data: b64(MP4) }] }] });
const bare = (r: { headers: Record<string, string> }) =>
  Object.keys(r.headers).map((h) => h.toLowerCase());

describe("a picture through the Gemini relay", () => {
  it("calls the relay and sends no key, with no stored key", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http, geminiRelay: RELAY },
      { google: false });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const g: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(g.ok).toBe(true);
    expect(s.seen).toHaveLength(1);
    expect(s.seen[0]!.url).toBe(`${RELAY}/generativelanguage.googleapis`
      + ".com/v1beta/interactions");
    expect(bare(s.seen[0]!)).not.toContain("x-goog-api-key");
    expect(JSON.stringify(s.seen[0])).not.toContain(r.key.google);
  });
  it("without a relay: the key goes in the header to Google", async () => {
    const s = scripted(() => imageAnswer());
    const r = await rig({ http: s.http });
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    await r.media.generate(CLIENT, request("image", { requestSheet: ref }));
    expect(s.seen[0]!.url).toBe(G);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe(r.key.google);
  });
});

describe("a film through the Gemini relay", () => {
  it("calls the relay, inline, with no key of ours", async () => {
    const s = scripted(() => film());
    const r = await rig({ http: s.http, geminiRelay: RELAY },
      { google: false });
    const ref = await sheet(r, { kind: "video", prompt: "a loaf turns" });
    const g: any = await r.media.generate(CLIENT,
      request("video", { requestSheet: ref }));
    expect(g.ok).toBe(true);
    expect(s.seen).toHaveLength(1);
    expect(s.seen[0]!.url.startsWith(`${RELAY}/generativelanguage`
      + ".googleapis.com/v1beta/interactions")).toBe(true);
    expect(bare(s.seen[0]!)).not.toContain("x-goog-api-key");
  });
});
