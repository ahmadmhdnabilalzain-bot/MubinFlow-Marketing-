// The live write proof: publishes one text post to the linked Page
// and removes it. It shows on a real Page, so it runs only when
// MARKETING_LINKEDIN_WRITE_LIVE=1, on the owner's word. Needs
// MARKETING_LINKEDIN_TOKEN (with w_organization_social and the read
// scopes), MARKETING_LINKEDIN_WRITE_PAGE (the Page's name, checked
// against what the token reaches) and MARKETING_LINKEDIN_OUT (a
// folder outside the repository).
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createLinkedInConnector } from "../src";
import { mkPost } from "./kit";
import { outside } from "./outside";

const live = process.env.MARKETING_LINKEDIN_WRITE_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: LinkedIn writing", () => {
  it("publishes one text post and removes it", async () => {
    const env = process.env;
    const repo = realpathSync(resolve(__dirname, "../../.."));
    expect(env.MARKETING_LINKEDIN_TOKEN).toBeTruthy();
    expect(env.MARKETING_LINKEDIN_WRITE_PAGE).toBeTruthy();
    mkdirSync(resolve(env.MARKETING_LINKEDIN_OUT ?? ""),
      { recursive: true });
    const out = realpathSync(resolve(env.MARKETING_LINKEDIN_OUT!));
    expect(outside(repo, out)).toBe(true);
    const host = marketingMemoryHost();
    const { connector } = createLinkedInConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "linkedin", wayIn: "operator-app", credential:
      env.MARKETING_LINKEDIN_TOKEN!, accountLabelData: "live write",
      consents: [] } as never);
    expect(l.ok).toBe(true);
    expect(l.linkedTo.organization).toBe(env.MARKETING_LINKEDIN_WRITE_PAGE);
    const w = host.capabilities.worker;
    const p: any = await connector.publish(w, CLIENT, { idempotencyKey:
      "live-proof-0001", post: mkPost("text", [],
        "Test post, removed at once.") } as never);
    writeFileSync(resolve(out, "publish.json"), JSON.stringify(p),
      { mode: 0o600 });
    expect(p.ok).toBe(true);
    const gone: any = await connector.removePost(w, CLIENT, {
      idempotencyKey: "live-proof-0002", platform: "linkedin",
      platformPostId: p.platformPostId } as never);
    expect(gone.ok).toBe(true);
  }, 600_000);
});
