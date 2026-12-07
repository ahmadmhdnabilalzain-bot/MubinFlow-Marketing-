// The Store-backed ledger: a key acts once even when the connector is
// made again (a restart) over the same Store.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, mkPost, rig } from "./wkit";
import { storeLedger } from "../src";
import { marketingMemoryHost } from "../../marketing/src/marketing";

function meta() {
  const posts: string[] = [];
  const handlers = [...healthy(), at("POST", "1001/feed", (u) => {
    posts.push(u.pathname);
    return json(200, { id: "1001_501" });
  })];
  return { posts, handlers };
}

describe("a connector over the Store's ledger", () => {
  it("acts once across a restart", async () => {
    const shared = marketingMemoryHost();
    const ledger = storeLedger(shared.ports.store);
    const m = meta();
    const post: any = mkPost("facebook", "text", [], "Open today");
    const go = async () => {
      const r = rig(m.handlers, undefined, () => ({ ledger }));
      await link(r, "facebook");
      return r.connector.publish(r.host.capabilities.worker, CLIENT,
        { idempotencyKey: "key-store-0001", post }) as Promise<any>;
    };
    const first = await go();
    const again = await go();
    expect(first).toMatchObject({ ok: true, platformPostId: "1001_501" });
    expect(again).toMatchObject({ ok: true, replayed: true,
      platformPostId: "1001_501" });
    expect(m.posts).toHaveLength(1);
  });
});
