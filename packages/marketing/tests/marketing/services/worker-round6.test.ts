import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { marketingWorker } from "../../../src/marketing";
import { fx, uid } from "../kit";
import {
  activation, DUE, madeCampaign, postAction, publicPost, release, setBudget,
  standing, stored, workerHost, type WorkerHost,
} from "./worker-kit";

const out = (r: any) => r.results.map((x: any) =>
  [x.outcome, x.code].filter(Boolean).join(":"));
const run = (h: WorkerHost, w: any = h.worker) =>
  w.runClient({ client: h.client });
const MIN = 60_000;
const withConn = (h: WorkerHost, over: object) => marketingWorker({
  ...h.host.ports, connector: { ...h.host.ports.connector, ...over } } as
  never, h.host.capabilities.worker);
/** A store whose transaction number `at` (from 1) fails, once. */
const failTx = (h: WorkerHost, at: number) => {
  let n = 0;
  const real = h.host.ports.store;
  const store = { ...real, transaction: (...x: [any, any]) => ++n === at
    ? Promise.resolve({ ok: false, code: "transaction-failed",
      message: "x" }) : real.transaction(...x) };
  return marketingWorker({ ...h.host.ports, store } as never,
    h.host.capabilities.worker);
};
async function update(h: WorkerHost, campaign: any, n: number,
  changes: object, more = {}) {
  const body = { type: "update-campaign", campaign: campaign.id, changes };
  const hash = marketingPayloadHash("update-campaign", body);
  const ref = uid(n + 200);
  await h.s.create(h.client, "payload", { client: h.client,
    ref: { type: "update-campaign", ref, hash }, body });
  const a = fx("action", h.client, { id: uid(n),
    idempotencyKey: `key-upd-${n}`, classId: "auto-create-ads-or-targeting",
    agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
    amount: "1.00", payload: { type: "update-campaign", ref, hash },
    allowedBy: { by: "person", release: uid(900) }, dueAt: DUE, ...more });
  await h.s.create(h.client, "action", a);
  await release(h, 700 + n, [a]);
  return a;
}

describe("1. an update is built from what was created, plus its changes",
  () => {
    it("refuses a stored spec replaced after the campaign was made",
      async () => {
        const h = await workerHost();
        const { spec, campaign } = await madeCampaign(h);
        const g = await h.s.get(h.client, "campaign-spec", spec.id) as any;
        const evil = { ...g.record, common: { ...g.record.common,
          total: "30.00", objective: "sales" } };
        await h.s.replace(h.client, "campaign-spec", evil, g.version);
        await update(h, campaign, 40, { budget: { amount: "10.00",
          per: "day" } });
        expect(out(await run(h))).toEqual(["refused:payload-mismatch"]);
        expect(h.conn.callLog().filter((l: any) =>
          l.op === "updateCampaign")).toEqual([]);
      });
    it("sends the created spec with every released change so far",
      async () => {
        const h = await workerHost();
        const { campaign } = await madeCampaign(h);
        const sent: any[] = [];
        const real = h.host.ports.connector;
        const w = withConn(h, { updateCampaign: (...x: [any, any, any]) => {
          sent.push(x[2].spec);
          return real.updateCampaign(...x);
        } });
        await update(h, campaign, 40, { budget: { amount: "10.00",
          per: "day" } });
        expect(out(await run(h, w))).toEqual(["done"]);
        await update(h, campaign, 41, { placements: ["feed"] });
        h.host.test.clock.advance(MIN);
        expect(out(await run(h, w))).toEqual(["done"]);
        expect(sent[1].common.budget.amount).toBe("10.00");
        expect(sent[1].common.placements).toEqual(["feed"]);
        expect(sent[1].common.total).toBe("400.00");
      });
  });

describe("2. one target is never in flight twice", () => {
  it("holds a second publish while the first's write is unsettled",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const post = await h.s.get(h.client, "post", a.payload.ref) as any;
      const b = await postAction(h, 2, { payload: a.payload,
        idempotencyKey: "key-post-2-second" });
      void post;
      await release(h, 902, [b]);
      const r = out(await run(h, failTx(h, 2)));
      expect(h.conn.actedCount()).toBe(1);
      expect(r).toContain("lost");
      expect(r.some((x: string) => x.startsWith("put-back:target-busy")))
        .toBe(true);
    });
  it("holds a second activation the same way", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    await activation(h, campaign, 50);
    await activation(h, campaign, 51, { idempotencyKey: "key-go-51-two" });
    const log = () => h.conn.callLog().filter((l: any) =>
      l.op === "activate" && l.outcome === "acted").length;
    await run(h, failTx(h, 2));
    expect(log()).toBe(1);
  });
});

describe("3. a platform's id has a strict shape", () => {
  it("refuses an id with words in it, and stores nothing of it",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const real = h.host.ports.connector;
      const w = withConn(h, { publish: async (...x: [any, any, any]) =>
        ({ ...(await real.publish(...x)),
          platformPostId: "id access_token=zzz sk-live-abc123" }) });
      expect(out(await run(h, w))[0]).toMatch(/platform-error/);
      const post = await h.s.get(h.client, "post", a.payload.ref) as any;
      expect(JSON.stringify(post.record)).not.toMatch(/zzz|sk-live/);
      expect(JSON.stringify(await stored(h, a.id)))
        .not.toMatch(/zzz|sk-live/);
    });
  it("accepts a long hex id as an id, and scrubs words around it",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const real = h.host.ports.connector;
      const hex = "a1b2c3d4e5".repeat(4);
      const w = withConn(h, { publish: async (...x: [any, any, any]) =>
        ({ ...(await real.publish(...x)), platformPostId: hex,
          note: `see ${hex} now` }) });
      expect(out(await run(h, w))).toEqual(["done"]);
      const s = await stored(h, a.id);
      expect(s.answerData.answer.platformPostId).toBe(hex);
      expect(JSON.stringify(s.answerData.answer.note ?? "")).not.toContain(hex);
    });
});

describe("4. an answer changes only what its operation can", () => {
  const record = async (h: WorkerHost, id: string) =>
    ((await h.s.get(h.client, "platform-campaign", id)) as any).record;
  it("takes no new campaign from an activate answer", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    await activation(h, campaign, 50);
    const real = h.host.ports.connector;
    const w = withConn(h, { activate: async (...x: [any, any, any]) => {
      const r = await real.activate(...x) as any;
      return { ...r, campaign: { ...r.campaign, id: uid(777) } };
    } });
    expect(out(await run(h, w))[0]).toMatch(/held:platform-answer-wrong/);
    const all = await h.s.list(h.client, "platform-campaign") as any;
    expect(all.records).toHaveLength(1);
    const op = await h.host.ports.notify.list(h.client,
      { kind: "operator" }) as any;
    expect(op.items.length).toBeGreaterThan(0);
  });
  it("does not let an update answer change the total", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    const real = h.host.ports.connector;
    const w = withConn(h, { updateCampaign: async (...x: [any, any, any]) => {
      const r = await real.updateCampaign(...x) as any;
      return { ...r, campaign: { ...r.campaign, total: "0.01" } };
    } });
    await update(h, campaign, 40, { placements: ["feed"] });
    expect(out(await run(h, w))[0]).toMatch(/held:platform-answer-wrong/);
    expect((await record(h, campaign.id)).total).toBe("400.00");
  });
  it("does not let a create answer overwrite a campaign", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    const real = h.host.ports.connector;
    const w = withConn(h, { createCampaign: async (...x: [any, any, any]) => {
      const r = await real.createCampaign(...x) as any;
      return { ...r, campaign: { ...r.campaign, id: campaign.id } };
    } });
    const spec = fx("campaign-spec", h.client, { id: uid(60) });
    await h.s.create(h.client, "campaign-spec", spec);
    const make = fx("action", h.client, { id: uid(61),
      idempotencyKey: "key-make-60", classId: "auto-create-ads-or-targeting",
      agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
      amount: "400.00", payload: { type: "campaign", ref: spec.id,
        hash: marketingPayloadHash("campaign", spec) },
      allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
    await h.s.create(h.client, "action", make);
    await release(h, 862, [make]);
    expect(out(await run(h, w))[0]).toMatch(/held:platform-answer-wrong/);
    expect(await record(h, campaign.id)).toEqual(campaign);
  });
  it("sets a raised total to the released one only", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    const body = { type: "raise-campaign-total", campaign: campaign.id,
      newTotal: "500.00" };
    const hash = marketingPayloadHash("raise-campaign-total", body);
    const ref = uid(240);
    await h.s.create(h.client, "payload", { client: h.client,
      ref: { type: "raise-campaign-total", ref, hash }, body });
    const a = fx("action", h.client, { id: uid(40),
      idempotencyKey: "key-raise-40", classId: "spend-above-client-budget",
      agent: "managing-director", platform: "meta-ads",
      carriesArabic: false, amount: "100.00",
      payload: { type: "raise-campaign-total", ref, hash },
      allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
    await h.s.create(h.client, "action", a);
    await release(h, 741, [a]);
    const real = h.host.ports.connector;
    const w = withConn(h, { raiseTotal: async (...x: [any, any, any]) => {
      const r = await real.raiseTotal(...x) as any;
      return { ...r, campaign: { ...r.campaign, total: "9999.00" } };
    } });
    expect(out(await run(h, w))[0]).toMatch(/held:platform-answer-wrong/);
    expect((await record(h, campaign.id)).total).toBe("400.00");
  });
});

describe("5. the latest time is checked before the claim and the call", () => {
  it("cancels a leased action whose worker died and whose time passed",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1, { notAfter: "2026-12-06T08:30:00Z" });
      await release(h, 901, [a]);
      const g = await h.s.get(h.client, "action", a.id) as any;
      await h.s.replace(h.client, "action", { ...g.record, state: "leased",
        leaseUntil: "2026-12-06T08:10:00Z" }, g.version);
      expect(out(await run(h))).toEqual(["expired:expired"]);
      expect(h.conn.callLog()).toEqual([]);
      expect((await stored(h, a.id)).state).toBe("cancelled");
    });
  it("cancels when the time passes between the claim and the call",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1, { notAfter: "2026-12-06T09:00:30Z" });
      await release(h, 901, [a]);
      const real = h.host.ports.store;
      let n = 0;
      const store = { ...real, transaction: async (...x: [any, any]) => {
        const r = await real.transaction(...x);
        if (++n === 1) h.host.test.clock.advance(60_000);
        return r;
      } };
      const w = marketingWorker({ ...h.host.ports, store } as never,
        h.host.capabilities.worker);
      expect(out(await run(h, w))).toEqual(["expired:expired"]);
      expect(h.conn.callLog()).toEqual([]);
    });
  it("still carries an action out AT its latest time", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1, { notAfter: "2026-12-06T09:00:00Z" });
    await release(h, 901, [a]);
    expect(out(await run(h))).toEqual(["done"]);
  });
});

describe("6. replies follow the client's setting", () => {
  const reply = async (h: WorkerHost) => {
    const conv = { id: uid(60), client: h.client, platform: "instagram",
      customerHandleData: "x", messages: [{ id: uid(61), direction: "in",
        wordsData: "hi", at: DUE }] };
    await h.s.create(h.client, "conversation", conv);
    h.conn.addConversation(h.client, "instagram", uid(60), "w");
    const body = { type: "reply", conversation: conv.id, words: "Thanks",
      replyClass: "faq" };
    const hash = marketingPayloadHash("reply", body);
    const ref = uid(260);
    await h.s.create(h.client, "payload", { client: h.client,
      ref: { type: "reply", ref, hash }, body });
    const a = fx("action", h.client, { id: uid(1),
      idempotencyKey: "key-reply-1", classId: "restart-social-after-stop",
      agent: "social-media-manager", platform: "instagram",
      carriesArabic: false, item: { type: "reply-class", id: "faq" },
      payload: { type: "reply", ref, hash },
      allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
    await h.s.create(h.client, "action", a);
    await release(h, 901, [a]);
  };
  const set = async (h: WorkerHost, replies: any) => {
    const g = await h.s.get(h.client, "settings", h.client) as any;
    await h.s.replace(h.client, "settings", { ...g.record, replies },
      g.version);
  };
  it.each([null, "client"])("refuses a reply while the setting is %s",
    async (v) => {
      const h = await workerHost();
      await set(h, v);
      await reply(h);
      expect(out(await run(h))).toEqual(["refused:replies-not-agents"]);
      expect(h.conn.callLog()).toEqual([]);
    });
  it("sends it once the client chose the agents", async () => {
    const h = await workerHost();
    await set(h, "agents");
    await reply(h);
    expect(out(await run(h))).toEqual(["done"]);
  });
});

describe("7. the activation hash covers the total", () => {
  it("refuses a campaign whose recorded total was edited with the amount",
    async () => {
      const h = await workerHost();
      const { campaign } = await madeCampaign(h);
      const a = await activation(h, campaign, 50);
      const g = await h.s.get(h.client, "platform-campaign",
        campaign.id) as any;
      await h.s.replace(h.client, "platform-campaign", { ...g.record,
        total: "30.00" }, g.version);
      const ga = await h.s.get(h.client, "action", a.id) as any;
      await h.s.replace(h.client, "action", { ...ga.record, amount: "30.00" },
        ga.version);
      expect(out(await run(h))).toEqual(["refused:payload-changed"]);
    });
});

describe("8. a boost's ceiling is what was released for the post", () => {
  it("sends the released amount, and the sum for the same post",
    async () => {
      const h = await workerHost();
      await setBudget(h, "500.00");
      const post = await publicPost(h, 5);
      const sent: any[] = [];
      const real = h.host.ports.connector;
      const w = withConn(h, { boost: (...x: [any, any, any]) => {
        sent.push(x[2].total);
        return real.boost(...x);
      } });
      const { boostAction } = await import("./worker-kit");
      const a = await boostAction(h, 1, post, "10.00");
      const b = await boostAction(h, 2, post, "15.00");
      await release(h, 901, [a, b]);
      expect(out(await run(h, w)).sort()).toEqual(["done", "done"]);
      expect(sent).toEqual(["25.00", "25.00"]);
    });
});

describe("9. a raise whose settle failed is settled on the retry", () => {
  it("finds the platform at the new total and ends done", async () => {
    const h = await workerHost();
    const { campaign } = await madeCampaign(h);
    const body = { type: "raise-campaign-total", campaign: campaign.id,
      newTotal: "500.00" };
    const hash = marketingPayloadHash("raise-campaign-total", body);
    const ref = uid(240);
    await h.s.create(h.client, "payload", { client: h.client,
      ref: { type: "raise-campaign-total", ref, hash }, body });
    const a = fx("action", h.client, { id: uid(40),
      idempotencyKey: "key-raise-40", classId: "spend-above-client-budget",
      agent: "managing-director", platform: "meta-ads",
      carriesArabic: false, amount: "100.00",
      payload: { type: "raise-campaign-total", ref, hash },
      allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
    await h.s.create(h.client, "action", a);
    await release(h, 741, [a]);
    expect(out(await run(h, failTx(h, 2)))).toEqual(["lost"]);
    h.conn.setReadData("meta-ads", "structure", { campaigns: {
      [campaign.platformCampaignIdData]: { total: "500.00" } } });
    h.host.test.clock.advance(11 * MIN);
    expect(out(await run(h))).toEqual(["done:already-done"]);
    const g = await h.s.get(h.client, "platform-campaign",
      campaign.id) as any;
    expect(g.record.total).toBe("500.00");
  });
});

describe("10. a throwing answer leaves no lease behind", () => {
  it("gives the lease back at its current version", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const w = withConn(h, { publish: async () => ({ ok: true,
      get platformPostId(): string { throw new Error("boom"); },
      status: "published" }) });
    const r = out(await run(h, w));
    expect(r[0]).toMatch(/^put-back/);
    expect((await stored(h, a.id)).state).not.toBe("leased");
  });
});
void standing;
