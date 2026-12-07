// The live proof: sign-in is the client's, so this takes an access
// token the client granted, links it, reads 28 days. It calls TikTok,
// so it runs only when MARKETING_TIKTOK_LIVE=1. Needs
// MARKETING_TIKTOK_TOKEN (a user access token with user.info.basic and
// video.list) and MARKETING_TIKTOK_OUT (a directory outside the
// repository, where the answer is written). Nothing is read from a file.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createTikTokConnector } from "../src";

const live = process.env.MARKETING_TIKTOK_LIVE === "1";
const d = describe.skipIf(!live);
const CLIENT = "demo-bakery";

d("live: TikTok", () => {
  it("links and reads 28 days", async () => {
    const token = process.env.MARKETING_TIKTOK_TOKEN ?? "";
    const given = resolve(process.env.MARKETING_TIKTOK_OUT ?? "");
    const repo = realpathSync(resolve(__dirname, "../../.."));
    expect(token).not.toBe("");
    expect(process.env.MARKETING_TIKTOK_OUT).toBeTruthy();
    mkdirSync(given, { recursive: true });
    const out = realpathSync(given);
    const rel = relative(repo, out);
    expect(rel.startsWith("..") || isAbsolute(rel)).toBe(true);
    const host = marketingMemoryHost({ start: new Date().toISOString() });
    const t = createTikTokConnector({ store: host.ports.store,
      secrets: host.ports.secrets, adapter: host.capabilities.adapter,
      clock: host.ports.clock });
    const link: any = await t.connector.link(host.capabilities.link,
      CLIENT, { platform: "tiktok", wayIn: "operator-app",
        credential: token, accountLabelData: "Live proof", consents: [{
          wording: "Allow reading my figures.",
          givenAt: new Date().toISOString() }] });
    expect(link.ok).toBe(true);
    const to = new Date(Date.now() - 86_400_000).toISOString()
      .slice(0, 10);
    const from = new Date(Date.now() - 28 * 86_400_000).toISOString()
      .slice(0, 10);
    const r: any = await t.connector.readResults(CLIENT,
      { platform: "tiktok", from, to });
    expect(r.ok).toBe(true);
    expect(JSON.stringify(r)).not.toContain(token);
    writeFileSync(resolve(out, "tiktok-results.json"),
      JSON.stringify(r.answer, null, 2));
  });
});
