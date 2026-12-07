// The live proof: link, 28 days of results. It calls LinkedIn with a
// token a Page administrator granted, so it runs only when
// MARKETING_LINKEDIN_LIVE=1. Needs MARKETING_LINKEDIN_TOKEN (a
// 3-legged token with the scopes in the README) and
// MARKETING_LINKEDIN_OUT (a directory outside the repository, where
// the answers are written). Nothing is read from a file.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createLinkedInConnector } from "../src";
import { outside } from "./outside";

const live = process.env.MARKETING_LINKEDIN_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: LinkedIn", () => {
  it("links and reads 28 days", async () => {
    const token = process.env.MARKETING_LINKEDIN_TOKEN ?? "";
    const given = resolve(process.env.MARKETING_LINKEDIN_OUT ?? "");
    const repo = realpathSync(resolve(__dirname, "../../.."));
    expect(token).not.toBe("");
    expect(process.env.MARKETING_LINKEDIN_OUT).toBeTruthy();
    mkdirSync(given, { recursive: true });
    const out = realpathSync(given);
    expect(outside(repo, out)).toBe(true);
    const host = marketingMemoryHost();
    const { connector } = createLinkedInConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock });
    const save = (n: string, v: unknown) =>
      writeFileSync(resolve(out, n), JSON.stringify(v, null, 2),
        { mode: 0o600 });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "linkedin", wayIn: "operator-app", credential: token,
      accountLabelData: "live proof", consents: [] });
    save("link.json", { ...l, connection: undefined, ok: l.ok });
    expect(l.ok).toBe(true);
    const day = (n: number) => new Date(Date.now() - n * 86_400_000)
      .toISOString().slice(0, 10);
    const r: any = await connector.readResults(CLIENT, { platform:
      "linkedin", from: day(28), to: day(1) });
    save("results.json", r);
    expect(r.ok).toBe(true);
  }, 600_000);
});
