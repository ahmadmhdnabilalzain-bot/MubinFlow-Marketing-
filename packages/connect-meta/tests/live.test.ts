// The live proof: link, 28 days of results, one business discovery.
// It calls Meta with a token the client granted, so it runs only when
// MARKETING_META_LIVE=1. Needs MARKETING_META_TOKEN (a Facebook Login
// user token), MARKETING_META_HANDLE (a public professional account)
// and MARKETING_META_OUT (a directory outside the repository, where
// the answers are written). Nothing is read from a file.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createMetaConnector } from "../src";

const live = process.env.MARKETING_META_LIVE === "1";
const d = describe.skipIf(!live);
const CLIENT = "demo-bakery";

d("live: Meta", () => {
  it("links, reads 28 days, reads one account", async () => {
    const token = process.env.MARKETING_META_TOKEN ?? "";
    const handle = process.env.MARKETING_META_HANDLE ?? "";
    const given = resolve(process.env.MARKETING_META_OUT ?? "");
    const repo = realpathSync(resolve(__dirname, "../../.."));
    expect(token).not.toBe("");
    expect(handle).not.toBe("");
    expect(process.env.MARKETING_META_OUT).toBeTruthy();
    mkdirSync(given, { recursive: true });
    // The real path, so a link into the repository is seen as inside.
    const out = realpathSync(given);
    const rel = relative(repo, out);
    expect(rel === ".." || rel.startsWith("../")
      || isAbsolute(rel)).toBe(true);
    const host = marketingMemoryHost();
    const { connector, publicFigures } = createMetaConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock });
    const save = (n: string, v: unknown) =>
      writeFileSync(resolve(out, n), JSON.stringify(v, null, 2),
        { mode: 0o600 });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "instagram", wayIn: "operator-app", credential: token,
      accountLabelData: "live proof", consents: [] });
    save("link.json", { ...l, connection: undefined, ok: l.ok });
    expect(l.ok).toBe(true);
    const to = new Date(Date.now() - 86_400_000).toISOString()
      .slice(0, 10);
    const from = new Date(Date.now() - 28 * 86_400_000).toISOString()
      .slice(0, 10);
    const r: any = await connector.readResults(CLIENT,
      { platform: "instagram", from, to });
    save("results.json", r);
    expect(r.ok).toBe(true);
    const a: any = await publicFigures.account(CLIENT,
      { platform: "instagram", handle });
    save("account.json", a);
    expect(a.ok).toBe(true);
    const p: any = await publicFigures.posts(CLIENT, { platform:
      "instagram", handle, since: `${from}T00:00:00Z`, max: 12 });
    save("posts.json", p);
    expect(p.ok).toBe(true);
  }, 600_000);
});
