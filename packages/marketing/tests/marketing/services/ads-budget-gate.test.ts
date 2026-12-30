// No ads campaign is created, changed or raised on the general action
// road before the client's own yes to a budget figure, and never above
// it (LEDGER 4gr, 4hn; lead ruling on 5dw).
import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { uid, fx } from "../kit";
import { paidOrder } from "./paid-kit";
import {
  boostAction, DUE, madeCampaign, publicPost, release, setBudget,
  workerHost, type WorkerHost,
} from "./worker-kit";

const yes = (h: WorkerHost, adAed: number) => paidOrder(h as never,
  { service: "paid-social", id: "ads-order", adAed });

async function create(h: WorkerHost, n: number, total: string) {
  const spec = fx("campaign-spec", h.client, { id: uid(n) });
  spec.common.total = total;
  await h.s.create(h.client, "campaign-spec", spec);
  const a = fx("action", h.client, { id: uid(n + 1),
    idempotencyKey: `key-gate-${n}`, classId: "auto-create-ads-or-targeting",
    agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
    amount: total, payload: { type: "campaign", ref: spec.id,
      hash: marketingPayloadHash("campaign", spec) },
    allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
  await h.s.create(h.client, "action", a);
  await release(h, 880 + n, [a]);
  return a;
}

async function result(h: WorkerHost) {
  const r = await h.worker.runClient({ client: h.client });
  return JSON.stringify(r);
}

const made = async (h: WorkerHost) => {
  const l = await h.s.list(h.client, "platform-campaign");
  return l.ok ? l.records.length : -1;
};

describe("no campaign without the client's own budget yes", () => {
  it("creates none for a client with no paid ads order", async () => {
    const h = await workerHost({ adsYes: false });
    await create(h, 30, "400.00");
    expect(await result(h)).toContain("no-client-budget-yes");
    expect(await made(h)).toBe(0);
  });

  it("creates none above the figure the client agreed", async () => {
    const h = await workerHost({ adsYes: false });
    await yes(h, 300);
    await create(h, 30, "400.00");
    expect(await result(h)).toContain("over-client-budget");
    expect(await made(h)).toBe(0);
  });

  it("counts the campaigns already standing against it", async () => {
    const h = await workerHost({ adsYes: false });
    await yes(h, 500);
    await create(h, 30, "400.00");
    await result(h);
    expect(await made(h)).toBe(1);
    await create(h, 40, "200.00");
    expect(await result(h)).toContain("over-client-budget");
    expect(await made(h)).toBe(1);
  });

  it("raises none past it, and does once a new yes covers it",
    async () => {
      const h = await workerHost({ adsYes: false });
      await yes(h, 500);
      const { campaign: c } = await madeCampaign(h, 30, "400.00");
      const body = { type: "raise-campaign-total", campaign: c.id,
        newTotal: "800.00" };
      const hash = marketingPayloadHash("raise-campaign-total", body);
      const ref = uid(201);
      await h.s.create(h.client, "payload", { client: h.client,
        ref: { type: "raise-campaign-total", ref, hash }, body } as never);
      const a = fx("action", h.client, { id: uid(1),
        idempotencyKey: "key-raise-1", classId: "spend-above-client-budget",
        agent: "managing-director", platform: "meta-ads", carriesArabic: false,
        amount: "400.00", payload: { type: "raise-campaign-total", ref, hash },
        allowedBy: { by: "person", release: uid(901) }, dueAt: DUE });
      await h.s.create(h.client, "action", a);
      await release(h, 901, [a]);
      expect(await result(h)).toContain("over-client-budget");
      const g = await h.s.get(h.client, "signup-order", "ads-order") as any;
      await h.s.replace(h.client, "signup-order", { ...g.record,
        adYes: { ...g.record.adYes, aed: 800 } }, g.version);
      await release(h, 902, [a]);
      expect(await result(h)).not.toContain("over-client-budget");
      const after = await h.s.get(h.client, "platform-campaign", c.id) as any;
      expect(after.record.total).toBe("800.00");
    });
});

describe("a boost spends, so it asks the same yes (4gr, 4hn)", () => {
  async function boost(h: WorkerHost, n: number, amount: string) {
    const a = await boostAction(h, n, await publicPost(h, n + 100), amount);
    await release(h, 900, [a]);
    return result(h);
  }
  const host = async () => {
    const h = await workerHost({ adsYes: false });
    await setBudget(h, "5000.00");
    return h;
  };

  it("boosts nothing for a client with no paid ads order", async () => {
    const h = await host();
    expect(await boost(h, 1, "10.00")).toContain("no-client-budget-yes");
  });

  it("boosts nothing above the agreed figure", async () => {
    const h = await host();
    await yes(h, 300);
    expect(await boost(h, 1, "400.00")).toContain("over-client-budget");
  });

  it("counts the campaigns standing against a boost", async () => {
    const h = await host();
    await yes(h, 500);
    await madeCampaign(h, 30, "450.00");
    expect(await boost(h, 1, "100.00")).toContain("over-client-budget");
  });

  it("counts the boosts already carried out", async () => {
    const h = await host();
    await yes(h, 150);
    expect(await boost(h, 1, "100.00")).toContain('"done"');
    await create(h, 30, "100.00");
    expect(await result(h)).toContain("over-client-budget");
  });
});
