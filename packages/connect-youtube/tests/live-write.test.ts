// The live write proof: uploads one film to the linked channel as
// PRIVATE, with a cover, then removes it. It shows on a real channel
// and spends the day's upload allowance (one upload, 50 units for the
// cover), so it runs only when MARKETING_YOUTUBE_WRITE_LIVE=1, on the
// owner's word. Needs MARKETING_YOUTUBE_TOKEN, MARKETING_YOUTUBE_WRITE_
// CHANNEL (the channel's name, checked against what the token reaches),
// MARKETING_YOUTUBE_WRITE_FILM (an mp4), MARKETING_YOUTUBE_WRITE_COVER
// (a jpg) and MARKETING_YOUTUBE_OUT (a folder outside the repository).
import {
  mkdirSync, readFileSync, realpathSync, writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createYoutubeConnector } from "../src";
import { outside } from "./outside";
import { mkPost } from "./wkit";

const live = process.env.MARKETING_YOUTUBE_WRITE_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: YouTube writing", () => {
  it("uploads one private film with a cover and removes it", async () => {
    const env = process.env;
    const token = env.MARKETING_YOUTUBE_TOKEN ?? "";
    const channel = env.MARKETING_YOUTUBE_WRITE_CHANNEL ?? "";
    const film = env.MARKETING_YOUTUBE_WRITE_FILM ?? "";
    const cover = env.MARKETING_YOUTUBE_WRITE_COVER ?? "";
    expect(token && channel && film && cover
      && env.MARKETING_YOUTUBE_OUT).toBeTruthy();
    mkdirSync(resolve(env.MARKETING_YOUTUBE_OUT!), { recursive: true });
    const out = realpathSync(resolve(env.MARKETING_YOUTUBE_OUT!));
    expect(outside(realpathSync(resolve(__dirname, "../../..")), out))
      .toBe(true);
    const host = marketingMemoryHost();
    const bytes = { "proof.mp4": new Uint8Array(readFileSync(film)),
      "proof.jpg": new Uint8Array(readFileSync(cover)) } as Record<string,
      Uint8Array>;
    const { connector } = createYoutubeConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock,
      files: { read: async (_c: string, ref: string) => bytes[ref]
        ? { ok: true as const, bytes: bytes[ref]! } : { ok: false as
          const, code: "not-found" as const, message: "no" } } });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "youtube", wayIn: "operator-app", credential: token,
      accountLabelData: "live write proof", consents: [],
      expectedChannel: channel } as never);
    expect(l.ok).toBe(true);
    const w = host.capabilities.worker;
    const p: any = await connector.publish(w, CLIENT, { idempotencyKey:
      "live-write-proof-1", post: mkPost("long-video", ["proof.mp4"],
        "Test film: will be removed", { coverFile: "proof.jpg",
          privacyStatus: "private" }) as never });
    writeFileSync(resolve(out, "publish.json"), JSON.stringify(
      { ok: p.ok, id: p.platformPostId, cover: p.coverSet,
        message: p.message }), { mode: 0o600 });
    expect(p.ok).toBe(true);
    const rm: any = await connector.removePost(w, CLIENT, {
      idempotencyKey: "live-write-proof-2", platform: "youtube",
      platformPostId: p.platformPostId });
    writeFileSync(resolve(out, "remove.json"), JSON.stringify(
      { ok: rm.ok, message: rm.message }), { mode: 0o600 });
    expect(rm.ok).toBe(true);
  }, 900_000);
});
