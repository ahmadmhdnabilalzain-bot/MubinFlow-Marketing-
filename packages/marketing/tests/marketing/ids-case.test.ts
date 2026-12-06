import { describe, expect, it } from "vitest";
import {
  marketingIds, marketingMemoryAudit, marketingMemoryNotify,
  marketingTestClock, type MarketingToolHost,
} from "../../src/marketing";
import { action, fx, seededHost, uid } from "./kit";

const A = "demo-bakery";
const up = (s: string) => s.toUpperCase();
const mixed = (s: string) => s.slice(0, 20) + s.slice(20).toUpperCase();
const UP = uid(7), UPPER = up(UP);
const refused = (r: any) => expect(r).toMatchObject({ ok: false });
const key = "00000000-0000-4000-8000-00000000abcd";

async function rig() {
  const { host, client } = await seededHost();
  // The ids the host makes next hold letters, so upper case differs.
  let last = "";
  while (!last.endsWith("9f")) last = host.ids();
  return { host, client, c: host.ports.connector, w: host.capabilities.worker,
    s: host.ports.store, h: host.test.connector };
}
const post = (client: string, more = {}) => fx("post", client,
  { id: uid(50), state: "ready", ...more });

describe("the store takes only lower-case ids", () => {
  it.each([up, mixed])("refuses a %p record id, key and lease", async (f) => {
    const { s } = await rig();
    refused(await s.create(A, "action", { ...action(1), id: f(uid(1)) }));
    await s.create(A, "action", action(1));
    refused(await s.create(A, "action",
      { ...action(1, A, { idempotencyKey: "other-key-1" }), id: f(uid(1)) }));
    refused(await s.replace(A, "action", { ...action(1), id: f(uid(1)) }, 1));
    refused(await s.get(A, "action", f(uid(1))));
    refused(await s.remove(A, "action", f(uid(1)), 1));
    refused(await s.returnLease(A, f(uid(1)), 1));
    expect(((await s.list(A, "action")) as any).records).toHaveLength(1);
    expect(await s.get(A, "action", uid(1))).toMatchObject({ ok: true });
  });
  it("refuses an upper-case charge for an invoice number", async () => {
    const { s, host } = await rig();
    const b = host.capabilities.billing;
    const one = { issuer: "demo-issuer", year: 2026, client: A };
    refused(await s.issueInvoiceNumber(b, { ...one, charge: up(uid(9)) }));
    const ok = (await s.issueInvoiceNumber(b,
      { ...one, charge: uid(9) })) as any;
    expect(ok.created).toBe(true);
    refused(await s.issueInvoiceNumber(b, { ...one, charge: up(uid(9)) }));
  });
});

describe("notify and audit take only lower-case ids", () => {
  it("refuses an upper-case item id and ref", async () => {
    const n = marketingMemoryNotify(marketingTestClock().port,
      marketingIds(0xa0));
    const to = { kind: "operator" as const };
    refused(await n.put(A, { to, kind: "to-read", refersTo: [UPPER] }));
    refused(await n.put(A, { to, kind: "to-read",
      refersTo: [`piece:${mixed(UP)}`] }));
    const p = (await n.put(A, { to, kind: "to-read",
      refersTo: [UP] })) as any;
    refused(await n.markRead(A, to, up(p.item.id)));
    expect(await n.markRead(A, to, p.item.id)).toMatchObject({ ok: true });
  });
  it("refuses an upper-case ref in an audit entry", async () => {
    const a = marketingMemoryAudit().port;
    const e = { who: { kind: "agent" as const, agent: "account-manager" as
      const }, at: "2026-12-06T09:00:00.000Z", kind: "move" as const };
    refused(await a.append(A, { ...e, refersTo: [UPPER] }));
    refused(await a.append(A, { ...e, refersTo: [mixed(UP)] }));
    expect(await a.append(A, { ...e, refersTo: [UP] }))
      .toMatchObject({ ok: true });
    expect(((await a.list(A)) as any).entries).toHaveLength(1);
  });
});

describe("the connector takes only lower-case ids", () => {
  it("refuses an upper-case id in a record it is given", async () => {
    const { c, w, client } = await rig();
    const k = (n: number) => `idem-key-${n}`;
    refused(await c.publish(w, client, { idempotencyKey: k(1),
      post: post(client, { id: UPPER }) }));
    refused(await c.createCampaign(w, client, { idempotencyKey: k(2),
      spec: fx("campaign-spec", client, { id: up(uid(8)) }) }));
    refused(await c.createAudience(w, client, { idempotencyKey: k(3),
      audience: fx("audience-spec", client, { id: UPPER }) }));
  });
  it("refuses an upper-case id it is asked about, and acts on none",
    async () => {
      const { c, w, client, h } = await rig();
      const k = (n: number) => `idem-key-${n}`;
      const p = (await c.publish(w, client, { idempotencyKey: k(1),
        post: post(client) })) as any;
      const camp = (await c.createCampaign(w, client, { idempotencyKey: k(2),
        spec: fx("campaign-spec", client) })) as any;
      const cid = camp.campaign.id, pid = p.platformPostId;
      expect(up(cid)).not.toBe(cid);
      expect(up(pid)).not.toBe(pid);
      h.addConversation(client, "instagram", `conv-${uid(5)}`, "Hi");
      const conv = `conv-${uid(5)}`;
      const before = h.actedCount();
      for (const f of [up, mixed]) {
        const rs = await Promise.all([
          c.activate(w, client, { idempotencyKey: k(10), campaignId: f(cid) }),
          c.pause(w, client, { idempotencyKey: k(11), campaignId: f(cid) }),
          c.raiseTotal(w, client, { idempotencyKey: k(12),
            campaignId: f(cid), total: "900.00" }),
          c.updateCampaign(w, client, { idempotencyKey: k(13),
            campaignId: f(cid), spec: fx("campaign-spec", client) }),
          c.removePost(w, client, { idempotencyKey: k(14),
            platform: "instagram", platformPostId: f(pid) }),
          c.boost(w, client, { idempotencyKey: k(15), platform: "meta-ads",
            platformPostId: f(pid), amount: "5.00", total: "50.00" }),
          c.reply(w, client, { idempotencyKey: k(16), platform: "instagram",
            conversationId: f(conv), words: "Hello" }),
          c.moderate(w, client, { idempotencyKey: k(17),
            platform: "instagram", commentId: f(conv), action: "hide" }),
        ]);
        rs.forEach(refused);
      }
      expect(h.actedCount()).toBe(before);
      expect(h.campaignState(cid)).toBe("paused");
      expect(h.postState(pid)).toBe("public");
      expect(await c.activate(w, client, { idempotencyKey: k(20),
        campaignId: cid })).toMatchObject({ ok: true });
    });
});

describe("payments take only lower-case UUID keys", () => {
  it("refuses an upper-case key, so it is never a second key", async () => {
    const { host, client } = await rig();
    const p = host.ports.payments, b = host.capabilities.billing;
    const t = host.test.payments;
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    const input = (k: string) => ({ idempotencyKey: k, cardRef: card,
      amount: "100.00" });
    const one = (await p.charge(b, client, input(key))) as any;
    expect(one.ok).toBe(true);
    for (const f of [up, mixed]) {
      refused(await p.charge(b, client, input(f(key))));
      refused(await p.refund(b, client, { idempotencyKey: f(key),
        providerRef: one.charge.providerRef, amount: "1.00" }));
      refused(await p.readByKey(client, f(key)));
    }
    expect(t.effects()).toBe(1);
    expect(await p.readByKey(client, key)).toMatchObject({ ok: true });
  });
});

describe("the runner takes only a lower-case task id", () => {
  it("refuses an upper-case task id", async () => {
    const { host, client } = await rig();
    const tools: MarketingToolHost = { call: async () =>
      ({ ok: true, output: {} }) };
    const task = fx("task", client);
    refused(await host.ports.runner.run(client, { tools,
      task: { ...task, id: up(task.id) } }));
  });
});
