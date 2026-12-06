import { describe, expect, it } from "vitest";
import type { MarketingConnectorHands } from "../../src/marketing";
import { fx, seededHost, uid } from "./kit";

const K = (n: number) => `idem-key-${n}`;
const post = (client: string, more = {}) => fx("post", client,
  { id: uid(50), state: "ready", ...more });
const spec = (client: string, more = {}) => fx("campaign-spec", client, more);

async function rig() {
  const { host, client } = await seededHost();
  return { host, client, c: host.ports.connector, h: host.test.connector,
    w: host.capabilities.worker, l: host.capabilities.link };
}
const acted = (h: MarketingConnectorHands, op: string) =>
  h.callLog().filter((x) => x.op === op && x.outcome === "acted").length;

describe("one key, calls at the same moment, one effect", () => {
  it("publishes once for three calls", async () => {
    const { client, c, h, w } = await rig();
    const out = await Promise.all([1, 2, 3].map(() => c.publish(w, client,
      { idempotencyKey: K(1), post: post(client) }))) as any[];
    expect(acted(h, "publish")).toBe(1);
    expect(new Set(out.map((o) => o.platformPostId)).size).toBe(1);
    expect(out.filter((o) => !o.replayed)).toHaveLength(1);
  });
  it("creates one campaign for two calls", async () => {
    const { client, c, h, w } = await rig();
    const out = await Promise.all([1, 2].map(() => c.createCampaign(w,
      client, { idempotencyKey: K(1), spec: spec(client) }))) as any[];
    expect(acted(h, "createCampaign")).toBe(1);
    expect(out[0].campaign.id).toBe(out[1].campaign.id);
  });
  it("acts once on every other writing call too", async () => {
    const { client, c, h, w } = await rig();
    const p = (await c.publish(w, client, { idempotencyKey: K(1),
      post: post(client) })) as any;
    await Promise.all([1, 2, 3].map(() => c.boost(w, client, {
      idempotencyKey: K(2), platform: "meta-ads", total: "50.00",
      platformPostId: p.platformPostId, amount: "10.00" })));
    await Promise.all([1, 2, 3].map(() => c.setAccountLimit(w, client, {
      idempotencyKey: K(3), platform: "meta-ads", amount: "99.00" })));
    await Promise.all([1, 2, 3].map(() => c.createAudience(w, client, {
      idempotencyKey: K(4), audience: fx("audience-spec", client) })));
    expect(acted(h, "boost")).toBe(1);
    expect(acted(h, "setAccountLimit")).toBe(1);
    expect(acted(h, "createAudience")).toBe(1);
  });
  it("shares a failure or lets a later call act, never both acting",
    async () => {
      const { client, c, h, w } = await rig();
      h.failNext({ platform: "instagram", op: "publish",
        code: "platform-error" });
      const input = { idempotencyKey: K(1), post: post(client) };
      const first = await Promise.all([1, 2].map(() =>
        c.publish(w, client, input)));
      expect(first.some((r) => !r.ok && r.code === "platform-error"))
        .toBe(true);
      expect(acted(h, "publish")).toBeLessThanOrEqual(1);
      const retry = await Promise.all([1, 2].map(() =>
        c.publish(w, client, input)));
      expect(retry.every((r) => r.ok)).toBe(true);
      expect(acted(h, "publish")).toBe(1);
    });
  it("charges once for three calls, and refunds once for three",
    async () => {
      const { host, client } = await rig();
      const p = host.ports.payments, b = host.capabilities.billing;
      const t = host.test.payments;
      const card = ((await p.saveCard(client,
        { providerRef: "pm_demo_a1" })) as any).cardRef;
      const input = { idempotencyKey: "bill-0001", cardRef: card,
        amount: "100.00" };
      const out = await Promise.all([1, 2, 3].map(() =>
        p.charge(b, client, input))) as any[];
      expect(t.effects()).toBe(1);
      expect(new Set(out.map((o) => o.charge.providerRef)).size).toBe(1);
      const ref = { idempotencyKey: "refund-01", amount: "10.00",
        providerRef: out[0].charge.providerRef };
      await Promise.all([1, 2, 3].map(() => p.refund(b, client, ref)));
      expect(t.effects()).toBe(2);
      const g = (await p.readCharge(client, ref.providerRef)) as any;
      expect(g.charge.refundedAmount).toBe("10.00");
    });
});

describe("enforced totals", () => {
  it("never lets an update raise a total", async () => {
    const { client, c, h, w } = await rig();
    const made = (await c.createCampaign(w, client, {
      idempotencyKey: K(1), spec: spec(client) })) as any;
    const big = spec(client, { common: { ...spec(client).common,
      total: "999999.00" } });
    const u = await c.updateCampaign(w, client, { idempotencyKey: K(2),
      campaignId: made.campaign.id, spec: big });
    expect(u).toMatchObject({ ok: false, code: "invalid-input" });
    expect(h.spend(made.campaign.id, 5000)).toBe(400);
  });
  it("raises a total only by its own operation, with the capability, "
    + "and logs it", async () => {
    const { client, c, h, w } = await rig();
    const made = (await c.createCampaign(w, client, {
      idempotencyKey: K(1), spec: spec(client) })) as any;
    const id = made.campaign.id;
    const ask = { idempotencyKey: K(2), campaignId: id, total: "500.00" };
    expect(await c.raiseTotal(undefined as never, client, ask))
      .toMatchObject({ ok: false, code: "not-permitted" });
    const r = (await c.raiseTotal(w, client, ask)) as any;
    expect(r.campaign).toMatchObject({ total: "500.00", state: "paused" });
    expect(acted(h, "raiseTotal")).toBe(1);
    expect(h.spend(id, 5000)).toBe(500);
    expect(await c.raiseTotal(w, client, { ...ask, idempotencyKey: K(3),
      total: "450.00" })).toMatchObject({ code: "invalid-input" });
    expect(await c.raiseTotal(w, "demo-cafe", { ...ask,
      idempotencyKey: K(4) })).toMatchObject({ ok: false });
  });
  it("counts each boost against the total stated, for the post",
    async () => {
      const { client, c, w } = await rig();
      const p = (await c.publish(w, client, { idempotencyKey: K(1),
        post: post(client) })) as any;
      const boost = (n: number, amount: string, total = "50.00") =>
        c.boost(w, client, { idempotencyKey: K(10 + n), platform: "meta-ads",
          platformPostId: p.platformPostId, amount, total });
      expect(await boost(1, "30.00")).toMatchObject({ ok: true });
      expect(await boost(2, "30.00"))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await boost(3, "20.00")).toMatchObject({ ok: true });
      expect(await boost(4, "0.01")).toMatchObject({ ok: false });
      expect(await boost(5, "60.00")).toMatchObject({ ok: false });
    });
  it("boosts only a live post of that platform's family", async () => {
    const { client, c, w } = await rig();
    const tt = (await c.publish(w, client, { idempotencyKey: K(1),
      post: post(client, { platform: "tiktok",
        kind: "short-video" }) })) as any;
    const ig = (await c.publish(w, client, { idempotencyKey: K(2),
      post: post(client, { id: uid(51) }) })) as any;
    const b = (id: string, n: number) => c.boost(w, client, {
      idempotencyKey: K(20 + n), platform: "meta-ads", platformPostId: id,
      amount: "5.00", total: "50.00" });
    expect(await b(tt.platformPostId, 1)).toMatchObject({ ok: false });
    expect(await b("no-such-post", 2)).toMatchObject({ code: "not-found" });
    await c.removePost(w, client, { idempotencyKey: K(3),
      platform: "instagram", platformPostId: ig.platformPostId });
    expect(await b(ig.platformPostId, 3)).toMatchObject({ ok: false });
  });
});

describe("a missing idempotency key", () => {
  it("is refused by every writing call", async () => {
    const { client, c, w } = await rig();
    const p = (await c.publish(w, client, { idempotencyKey: K(1),
      post: post(client) })) as any;
    const missing = [undefined, null, 7, "", "short", {}];
    for (const k of missing) {
      const key = { idempotencyKey: k as never };
      const rs = await Promise.all([
        c.publish(w, client, { ...key, post: post(client) }),
        c.createCampaign(w, client, { ...key, spec: spec(client) }),
        c.createAudience(w, client, { ...key,
          audience: fx("audience-spec", client) }),
        c.setAccountLimit(w, client, { ...key, platform: "meta-ads",
          amount: "9.00" }),
        c.boost(w, client, { ...key, platform: "meta-ads", total: "50.00",
          platformPostId: p.platformPostId, amount: "10.00" }),
        c.removePost(w, client, { ...key, platform: "instagram",
          platformPostId: p.platformPostId }),
      ]);
      for (const r of rs) {
        expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      }
    }
  });
  it("is refused by charge and refund", async () => {
    const { host, client } = await rig();
    const p = host.ports.payments, b = host.capabilities.billing;
    const card = ((await p.saveCard(client,
      { providerRef: "pm_demo_a1" })) as any).cardRef;
    for (const k of [undefined, null, 7, "", "short"]) {
      expect(await p.charge(b, client, { cardRef: card, amount: "1.00",
        idempotencyKey: k as never }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await p.refund(b, client, { providerRef: "ch_1",
        amount: "1.00", idempotencyKey: k as never }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
  });
});

describe("linking takes its own capability", () => {
  it("refuses link, refresh and unlink without it, and changes nothing",
    async () => {
      const { host, client, c, w } = await rig();
      const wrong = [undefined, null, {}, w, host.capabilities.adapter,
        host.capabilities.billing];
      const before = await host.ports.store.get(client, "connection",
        "instagram") as any;
      for (const cap of wrong) {
        const rs = await Promise.all([
          c.link(cap as never, client, { platform: "instagram",
            wayIn: "operator-app", credential: "demo-credential-12345",
            accountLabelData: "x", consents: [] }),
          c.refresh(cap as never, client, "instagram"),
          c.unlink(cap as never, client, "instagram"),
        ]);
        for (const r of rs) {
          expect(r).toMatchObject({ ok: false, code: "not-permitted" });
        }
      }
      const after = await host.ports.store.get(client, "connection",
        "instagram") as any;
      expect(after).toEqual(before);
      const o = await host.ports.secrets.open(client,
        after.record.secretRef, host.capabilities.adapter);
      expect(o.ok).toBe(true);
    });
});

describe("the capability is checked first", () => {
  it("tells a caller without it nothing, whatever else is wrong",
    async () => {
      const { client, c } = await rig();
      const junk = { idempotencyKey: K(1), post: "x", spec: 7,
        audience: null, campaignId: "nope", platformPostId: "nope",
        platform: "nope", amount: "x", total: "x", conversationId: "nope",
        commentId: "nope", words: 3, action: "x" };
      const other = { ...junk, post: post("demo-cafe"),
        spec: spec("demo-cafe") };
      for (const cap of [undefined, null, {}, 7, "worker"]) {
        for (const input of [junk, other, {}, null, undefined]) {
          const rs = await Promise.all([
            c.publish(cap as never, client, input as never),
            c.removePost(cap as never, client, input as never),
            c.createCampaign(cap as never, client, input as never),
            c.updateCampaign(cap as never, client, input as never),
            c.raiseTotal(cap as never, client, input as never),
            c.createAudience(cap as never, client, input as never),
            c.activate(cap as never, client, input as never),
            c.pause(cap as never, client, input as never),
            c.setAccountLimit(cap as never, client, input as never),
            c.boost(cap as never, client, input as never),
            c.reply(cap as never, client, input as never),
            c.moderate(cap as never, client, input as never),
          ]);
          for (const r of rs) {
            expect(r).toEqual({ ok: false, code: "not-permitted",
              message: "the action worker alone writes" });
          }
        }
      }
    });
});
