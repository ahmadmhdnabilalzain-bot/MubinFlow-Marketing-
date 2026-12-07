// The live write proof: publishes one picture to a named Facebook
// Page and removes it. It shows on a real page, so it runs only when
// MARKETING_META_WRITE_LIVE=1, on the owner's word. Needs
// MARKETING_META_TOKEN (a Facebook Login user token with the write
// permissions), MARKETING_META_WRITE_PAGE (the Page's name, checked
// against what the token reaches), MARKETING_META_WRITE_PICTURE (a
// JPEG file) and MARKETING_META_OUT (a folder outside the repository).
// Instagram media cannot be removed through the API, so this proof
// uses a Page.
import {
  mkdirSync, readFileSync, realpathSync, writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createMetaConnector } from "../src";
import { outside } from "./outside";
import { mkPost } from "./wkit";

const live = process.env.MARKETING_META_WRITE_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: Meta writing", () => {
  it("publishes one picture to a named Page and removes it", async () => {
    const env = process.env;
    const token = env.MARKETING_META_TOKEN ?? "";
    const page = env.MARKETING_META_WRITE_PAGE ?? "";
    const picture = env.MARKETING_META_WRITE_PICTURE ?? "";
    expect(token && page && picture && env.MARKETING_META_OUT).toBeTruthy();
    mkdirSync(resolve(env.MARKETING_META_OUT!), { recursive: true });
    const out = realpathSync(resolve(env.MARKETING_META_OUT!));
    expect(outside(realpathSync(resolve(__dirname, "../../..")), out))
      .toBe(true);
    const host = marketingMemoryHost();
    const bytes = new Uint8Array(readFileSync(picture));
    const { connector } = createMetaConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock,
      check: async () => ({ ok: true }),
      files: { read: async () => ({ ok: true, bytes }),
        publicAddress: async () => ({ ok: false, code: "not-public",
          message: "not used for a Page picture" }) } as never });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "facebook", wayIn: "operator-app", credential: token,
      accountLabelData: "live write proof", consents: [],
      expectedPage: page } as never);
    expect(l.ok).toBe(true);
    const w = host.capabilities.worker;
    const p: any = await connector.publish(w, CLIENT, { idempotencyKey:
      "live-write-proof-1", post: mkPost("facebook", "image",
        ["proof.jpg"], "Test post: will be removed.") as never });
    writeFileSync(resolve(out, "publish.json"), JSON.stringify(
      { ok: p.ok, id: p.platformPostId, message: p.message }),
    { mode: 0o600 });
    expect(p.ok).toBe(true);
    const rm: any = await connector.removePost(w, CLIENT, {
      idempotencyKey: "live-write-proof-2", platform: "facebook",
      platformPostId: p.platformPostId });
    writeFileSync(resolve(out, "remove.json"), JSON.stringify(
      { ok: rm.ok, message: rm.message }), { mode: 0o600 });
    expect(rm.ok).toBe(true);
  }, 300_000);
});
