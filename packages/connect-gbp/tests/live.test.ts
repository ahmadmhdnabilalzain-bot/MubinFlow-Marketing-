// The live proof: link a profile with a refresh token the client
// granted, read 28 days. It calls Google, so it runs only when
// MARKETING_GBP_LIVE=1. Needs MARKETING_GBP_CLIENT_ID,
// MARKETING_GBP_CLIENT_SECRET (the Cloud project's OAuth client),
// MARKETING_GBP_REFRESH (a refresh token for the scope business.manage)
// and MARKETING_GBP_OUT (a directory outside the repository, where the
// answers are written). It reads only; it publishes nothing. The
// project must have been approved for the Business Profile APIs.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createGbpConnector } from "../src";

const live = process.env.MARKETING_GBP_LIVE === "1";
const d = describe.skipIf(!live);
const CLIENT = "demo-bakery";

d("live: Google Business Profile", () => {
  it("links, reads 28 days and the latest posts", async () => {
    const env = process.env;
    const given = resolve(env.MARKETING_GBP_OUT ?? "");
    const repo = realpathSync(resolve(__dirname, "../../.."));
    for (const k of ["CLIENT_ID", "CLIENT_SECRET", "REFRESH", "OUT"]) {
      expect(env[`MARKETING_GBP_${k}`], k).toBeTruthy();
    }
    mkdirSync(given, { recursive: true });
    const out = realpathSync(given);
    const rel = relative(repo, out);
    expect(rel === ".." || rel.startsWith("../")
      || isAbsolute(rel)).toBe(true);
    const host = marketingMemoryHost();
    const minted = marketingMintCapabilities({}, ["platform-app"]);
    if (!minted.ok) throw new Error("mint");
    const seal = async (v: string) => ((await host.ports.secrets.seal(
      "operator", { purpose: "platform-app", value: v })) as any).ref;
    const { connector } = createGbpConnector({ store: host.ports.store,
      secrets: host.ports.secrets, adapter: host.capabilities.adapter,
      clock: host.ports.clock, app: { holder: "operator",
        idRef: await seal(env.MARKETING_GBP_CLIENT_ID!),
        secretRef: await seal(env.MARKETING_GBP_CLIENT_SECRET!),
        adapter: minted.capabilities.adapter } });
    const save = (n: string, v: unknown) => writeFileSync(
      resolve(out, n), JSON.stringify(v, null, 2), { mode: 0o600 });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "google-business-profile", wayIn: "operator-app",
      credential: env.MARKETING_GBP_REFRESH!, accountLabelData: "live proof",
      consents: [] });
    save("link.json", { ...l, connection: undefined, ok: l.ok });
    expect(l.ok).toBe(true);
    const day = (n: number) => new Date(Date.now() - n * 86_400_000)
      .toISOString().slice(0, 10);
    const r: any = await connector.readResults(CLIENT, { platform:
      "google-business-profile", from: day(28), to: day(1) });
    save("results.json", r);
    expect(r.ok).toBe(true);
    const w: any = await connector.listConversations(CLIENT,
      "google-business-profile");
    save("reviews-waiting.json", w);
    expect(w.ok).toBe(true);
  }, 600_000);
});
