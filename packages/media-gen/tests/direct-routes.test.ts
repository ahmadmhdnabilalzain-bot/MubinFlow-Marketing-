// The fal adapter through the router (no lip-sync: LEDGER 4pa). Stand-ins
// only: no live call, no real key.
import { describe, expect, it } from "vitest";
import { adapterFor } from "../src/prepare";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import {
  CLIENT, request, rig, sheet,
} from "./kit";

/** A rig with the minted capabilities. */
async function wired(more: object = {}) {
  const r: any = await rig(more);
  const minted: any = marketingMintCapabilities({}, ["media-google",
    "media-elevenlabs", "media-runpod"]);
  r.opts.keys.cap = minted.capabilities.adapter;
  return r;
}

describe("who makes what", () => {
  it("routes each model to its own adapter", () => {
    const find = (kind: any, provider: string, model: string) => {
      const a: any = adapterFor(request(kind,
        { requestSheet: "x", provider, model }));
      return a.table?.provider;
    };
    // Lip-sync is gone: no adapter takes provider sync.
    expect(adapterFor(request("video", { requestSheet: "x",
      provider: "sync", model: "sync-3" }))).toBe("none");
    expect(find("image", "fal", "nano_banana_3")).toBe("fal");
    expect(find("video", "fal", "alibaba/happy-wan/text-to-video"))
      .toBe("fal");
    expect(find("video", "fal", "muse_video_2_0")).toBe("fal");
    // No adapter exists for a removed provider (LEDGER 4pa, 4pc).
    for (const [kind, provider, model] of [
      ["image", "openai", "gpt-image-2.6-flare"],
      ["image", "byteplus", "dola-seedream-5-5-261028"],
      ["video", "byteplus", "dreamina-seedance-2-5-260628"],
      ["video", "fal", "bytedance/seedance-2.0/text-to-video"],
      ["video", "google", "gemini-omni-1.2-flash"],
      ["image", "google", "nano_banana_3"],
      ["video", "higgsfield", "happy_wan"]] as const) {
      expect(adapterFor(request(kind, { requestSheet: "x", provider,
        model })), model).toBe("none");
    }
  });
});

describe("Nano Banana 3 through the router", () => {
  it("prices Nano Banana 3 by table", async () => {
    const r = await wired();
    const ref = await sheet(r, { kind: "image", prompt: "a loaf" });
    const e: any = await r.media.estimate(CLIENT, request("image", {
      requestSheet: ref, model: "nano_banana_3" }));
    expect(e.ok).toBe(true);
    expect(e.estimate).toBeGreaterThan(30_000);
  });
});
