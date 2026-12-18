// The Google adapter through the Gemini relay, against the scripted
// seam: the address is the relay's, no key is opened or sent here.
// Unset, the calls go to Google with the key in its header, as before.
// No call is made to Google.
import { describe, expect, it } from "vitest";
import { CLIENT, imageAnswer, rig, scripted, sheet, request } from "./kit";

const RELAY = "https://relay.example.test";
const G = "https://generativelanguage.googleapis.com/v1beta/interactions";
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
