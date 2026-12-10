// One live proof: one public business account on each platform. It
// spends credits from the account whose key is in the environment,
// so it runs only when MARKETING_PROVIDER_LIVE=1. The key is read
// from SCRAPECREATORS_API_KEY and the handles from
// MARKETING_PROVIDER_TIKTOK, _INSTAGRAM and _FACEBOOK. Every call is
// live (no cache window). Nothing is printed beyond counts.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createPublicProvider } from "../src";

const live = process.env.MARKETING_PROVIDER_LIVE === "1";

describe.skipIf(!live)("live: one account on each platform", () => {
  it("reads an account and a few posts for each", async () => {
    const host = marketingMemoryHost();
    const cap: any = marketingMintCapabilities({}, ["public-provider"]);
    const s: any = await host.ports.secrets.seal("operator", {
      purpose: "public-provider",
      value: process.env.SCRAPECREATORS_API_KEY ?? "" });
    const p = createPublicProvider({ clock: host.ports.clock,
      keys: { secrets: host.ports.secrets, cap: cap.capabilities.adapter,
        holder: "operator", slot: { name: "public-provider-token",
          ref: s.ref } }, bounds: { maxPosts: 5 } });
    const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
    for (const platform of ["tiktok", "instagram", "facebook"] as const) {
      const handle = process.env[`MARKETING_PROVIDER_${
        platform.toUpperCase()}`] ?? "";
      const a: any = await p.account("live", { platform, handle });
      expect(a.ok, a.message).toBe(true);
      const q: any = await p.posts("live", { platform, handle, since,
        max: 5 });
      expect(q.ok, q.message).toBe(true);
      console.log(platform, "followers" in a.account, q.posts.length,
        q.complete);
    }
  }, 600_000);
});
