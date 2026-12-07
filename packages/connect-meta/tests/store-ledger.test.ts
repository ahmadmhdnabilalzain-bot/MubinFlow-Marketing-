// The Store-backed ledger: a key acts once even when the connector is
// made again (a restart) over the same Store.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, files, healthy, igMeta, json, link, mkPost, rig,
  scriptedAll, store,
} from "./wkit";
import { createMetaConnector, storeLedger } from "../src";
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

/** Two connector instances over one Store, as two processes. */
function twoOverStore(hang?: { on: boolean }) {
  const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
  const m = igMeta();
  const s = scriptedAll(m.handlers);
  const http = hang ? async (r: any) => hang.on && r.url.includes(
    "status_code") ? new Promise<never>(() => {}) : s.http(r) : s.http;
  const opts = { store: host.ports.store, secrets: host.ports.secrets,
    adapter: host.capabilities.adapter, clock: host.ports.clock, http,
    ledger: storeLedger(host.ports.store), timeoutMs: 600_000,
    files: files(store("a.jpg")), check: async () => ({ ok: true as const }),
    polls: { max: 2, everyMs: 1 }, sleep: async () => {} };
  return { host, m, a: createMetaConnector(opts),
    b: createMetaConnector(opts) };
}
const go = (t: ReturnType<typeof twoOverStore>, c: any, key: string,
  words = "Fresh") => c.connector.publish(t.host.capabilities.worker,
  CLIENT, { idempotencyKey: key, post: mkPost("instagram", "image",
    ["a.jpg"], words) });
const linked = async (t: ReturnType<typeof twoOverStore>) => {
  const l: any = await t.a.connector.link(t.host.capabilities.link, CLIENT, {
    platform: "instagram", wayIn: "operator-app", credential:
      "USER-1234567890", accountLabelData: "Bakery", consents: [] } as never);
  expect(l.ok).toBe(true);
};

describe("two connectors over one Store", () => {
  it("publish once for one key", async () => {
    const t = twoOverStore();
    await linked(t);
    const [x, y]: any[] = await Promise.all([
      go(t, t.a, "key-store-0002"), go(t, t.b, "key-store-0002")]);
    expect(t.m.seen.containers).toHaveLength(1);
    expect(t.m.seen.published).toHaveLength(1);
    expect([x.ok, y.ok].filter(Boolean)).toHaveLength(1);
    const again: any = await go(t, t.b, "key-store-0002");
    expect(again).toMatchObject({ ok: true, replayed: true });
    expect(t.m.seen.published).toHaveLength(1);
  });
  it("a lapsed lease is taken over, with the steps taken", async () => {
    const hang = { on: true };
    const t = twoOverStore(hang);
    await linked(t);
    void go(t, t.a, "key-store-0003");
    await new Promise((r) => setTimeout(r, 50));
    expect(t.m.seen.containers).toHaveLength(1);
    const early: any = await go(t, t.b, "key-store-0003");
    expect(early).toMatchObject({ ok: false });
    expect(early.message).toContain("in use by another call");
    hang.on = false;
    t.host.test.clock.advance(11 * 60_000);
    const late: any = await go(t, t.b, "key-store-0003");
    expect(late).toMatchObject({ ok: true, platformPostId: "18001" });
    expect(t.m.seen.containers).toHaveLength(1);
    expect(t.m.seen.published).toEqual(["7001"]);
  });
});
