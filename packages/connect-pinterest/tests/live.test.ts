// The live proof: links a token and lists boards. It calls Pinterest
// with a user token, so it runs only when MARKETING_PINTEREST_LIVE=1
// (needs MARKETING_PINTEREST_TOKEN with user_accounts:read and
// boards:read). It writes nothing and posts nothing.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createPinterestConnector } from "../src";

const live = process.env.MARKETING_PINTEREST_LIVE === "1";

describe.skipIf(!live)("live: Pinterest", () => {
  it("links and lists a page of boards", async () => {
    const token = process.env.MARKETING_PINTEREST_TOKEN ?? "";
    expect(token).not.toBe("");
    const host = marketingMemoryHost();
    const c = createPinterestConnector({ secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock });
    const l: any = await c.link(host.capabilities.link, "live-check", {
      platform: "pinterest", wayIn: "operator-app", credential: token,
      accountLabelData: "Live check", consents: [{ wording: "Live "
        + "check.", givenAt: new Date().toISOString() }] });
    expect(l.ok).toBe(true);
    const b: any = await c.listBoards("live-check", { pageSize: 5 });
    expect(b.ok).toBe(true);
  });
});
