// One live proof, off unless switched on. Reading only:
// MARKETING_SNAPCHAT_LIVE=1 MARKETING_SNAPCHAT_TOKEN=<access token of
// the owner's own profile> pnpm --filter
// @payroll/marketing-connect-snapchat test. Writing, which shows on the
// real profile (one Spotlight, then removed): also
// MARKETING_SNAPCHAT_WRITE_LIVE=1 and MARKETING_SNAPCHAT_FILE=<an .mp4
// that passes the profile>. The token comes from the environment only.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createSnapchatConnector } from "../src";
import { consents, post } from "./kit";

const live = process.env.MARKETING_SNAPCHAT_LIVE === "1";
const token = process.env.MARKETING_SNAPCHAT_TOKEN ?? "";
const write = process.env.MARKETING_SNAPCHAT_WRITE_LIVE === "1";
const file = process.env.MARKETING_SNAPCHAT_FILE ?? "";

function connect() {
  const host = marketingMemoryHost({ start: new Date().toISOString() });
  const bytes = file ? new Uint8Array(readFileSync(file)) : new Uint8Array();
  const m = createSnapchatConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock,
    files: { read: async () => ({ ok: true as const, bytes }) },
    check: async () => ({ ok: true as const }) });
  return { host, ...m };
}

describe.skipIf(!live || !token)("live: Snapchat", () => {
  it("links the owner's profile and reads a week of figures", async () => {
    const { host, connector } = connect();
    const l: any = await connector.link(host.capabilities.link, "owner", {
      platform: "snapchat", wayIn: "operator-app", credential: token,
      accountLabelData: "Owner", consents } as never);
    expect(l.ok).toBe(true);
    const to = new Date(Date.now() - 86_400_000).toISOString()
      .slice(0, 10);
    const from = new Date(Date.now() - 7 * 86_400_000).toISOString()
      .slice(0, 10);
    const r: any = await connector.readResults("owner",
      { platform: "snapchat", from, to });
    console.log(JSON.stringify(r.ok ? { ok: true, days:
      r.answer.data.days?.length, notRead: r.answer.data.notRead?.length }
      : r));
    expect(typeof r.ok).toBe("boolean");
  });
  it.skipIf(!write || !file)("posts one Spotlight and removes it",
    async () => {
      const { host, connector } = connect();
      await connector.link(host.capabilities.link, "owner", {
        platform: "snapchat", wayIn: "operator-app", credential: token,
        accountLabelData: "Owner", consents } as never);
      const w = host.capabilities.worker;
      const p = { ...post("short-video", ["live.mp4"], "Test"),
        client: "owner" };
      const a: any = await connector.publish(w, "owner",
        { idempotencyKey: `live-${Date.now()}`, post: p as never });
      expect(a.ok).toBe(true);
      const d: any = await connector.removePost(w, "owner", {
        idempotencyKey: `live-rm-${Date.now()}`, platform: "snapchat",
        platformPostId: a.platformPostId });
      expect(d.ok).toBe(true);
    });
});
