// Each way out, called with an open talk: what leaves is counted. A talk
// of the same order, with and without a piece, holds; of another piece
// or another order it does not.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingAboutNote, marketingMemoryChannel, marketingSendQueued,
  marketingTalkHold, marketingTalkShut,
} from "../../../src/marketing";
import { fx, rig, uid } from "./kit";
import { peopleRig, storePlanDocs } from "./people-kit";
import { marketingSeatReleases }
  from "../../../src/marketing/services/orchestrator-seat-release";
import {
  activation, madeCampaign, postAction, release, workerHost,
} from "./worker-kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const AT = "2026-12-05T09:00:00Z";
const ref = (artifact: string) => ({ ref: { artifact, version: 1 } });

async function talk(store: any, client: string, more: object) {
  const t = { ...marketingTalkOpen({ id: "talk-m", client, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which?" }, AT),
  ...more };
  const w = await store.create(client, "consult", t);
  expect(w.ok, JSON.stringify(w)).toBe(true);
}

const JOB = "C-0001-J001", OTHER = "C-0001-J002";

describe("a delivery message", () => {
  /** How many mails left. */
  async function sent(about: object, crashes = 0) {
    const r = await rig();
    const store = r.host.ports.store;
    await talk(store, r.client, about);
    const m = { id: "m1", client: r.client, direction: "out",
      state: "queued", reason: "delivery", at: AT,
      text: { en: "Ready.", ar: "جاهز." } };
    const w = await store.create(r.client, "client-message",
      { ...m, jobNumber: JOB } as never);
    expect(w.ok, JSON.stringify(w)).toBe(true);
    const channel = marketingMemoryChannel();
    let left = crashes;
    const env = { store: { ...store, list: store.list.bind(store),
      get: store.get.bind(store),
      transaction: (c: string, f: never) => {
        if (left-- > 0) throw new Error("died after sending");
        return store.transaction(c, f);
      } }, now: () => AT };
    const run = () => marketingSendQueued(env as never, r.client, channel,
      async () => "owner@example.com");
    for (let n = 0; n <= crashes; n += 1) await run().catch(() => null);
    await run();
    return channel.sent.length;
  }
  it.each([
    ["its job, with a piece", { jobNumber: JOB, ...ref("seo-audit") }, 0],
    ["its job, no piece", { jobNumber: JOB }, 0],
    ["naming no order", {}, 0],
    ["another job", { jobNumber: OTHER }, 1],
    ["another job, with a piece",
      { jobNumber: OTHER, ...ref("seo-audit") }, 1],
  ])("talk of %s: %s left", async (_n, about, left) => {
    expect(await sent(about as object)).toBe(left);
  });
  it("is sent once when the run dies between sending and filing",
    async () => expect(await sent({ jobNumber: OTHER }, 1)).toBe(1));
});

describe("an ad launch", () => {
  it.each(["paid-media-plan", "budget-allocation", "campaign-build",
    "content-calendar"])("waits on an open talk on the %s, then goes",
    async (plan) => {
      const h = await workerHost();
      const made = await madeCampaign(h);
      const before = h.conn.actedCount();
      await talk(h.s, h.client, ref(plan));
      await activation(h, made.campaign, 40);
      await h.worker.runClient({ client: h.client });
      expect(h.conn.actedCount()).toBe(before);
      const g: any = await h.s.get(h.client, "consult", "talk-m");
      await h.s.replace(h.client, "consult", { ...g.record,
        state: "confirmed", answer: "Yes.", answeredAt: AT }, g.version);
      await h.worker.runClient({ client: h.client });
      expect(h.conn.actedCount()).toBe(before + 1);
    });
});

describe("a post", () => {
  it("is not held by a talk of another order's piece", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const before = h.conn.actedCount();
    await talk(h.s, h.client, { order: "order-other", ...ref("seo-audit") });
    await h.worker.runClient({ client: h.client });
    expect(h.conn.actedCount()).toBe(before + 1);
  });
});

describe("a worker's note", () => {
  const notes = [["social/o1/month-ready", "stage"],
    ["ads/o1/money", "approve-money"],
    ["ads-preview/o1/shown", "stage"],
    ["order/o1/payment/pay", "stage"]] as const;
  async function held(about: object, key: string, kind: string) {
    const r = await rig();
    const store = r.host.ports.store;
    await talk(store, r.client, about);
    const of = await marketingAboutNote(store, r.client, { key, kind });
    return of !== null
      && await marketingTalkShut(store, r.client, of) !== null;
  }
  it.each(notes)("%s waits on a talk of a piece of its order",
    async (key, kind) => {
      expect(await held({ order: "o1", ...ref("seo-audit") }, key, kind))
        .toBe(true);
      expect(await held({ jobNumber: "o1" }, key, kind)).toBe(true);
      expect(await held({ order: "o2" }, key, kind)).toBe(false);
    });
  it("a delay notice of the same order goes", async () => {
    expect(await held({ order: "o1" }, "ads/o1/late", "delay"))
      .toBe(false);
  });
});

describe("a piece's mail", () => {
  it("of another job is not held by this job's talk", async () => {
    const r = await rig();
    const store = r.host.ports.store;
    await talk(store, r.client,
      { jobNumber: JOB, ...ref("design-deliverable") });
    const about = (job: string) => ({ piece: ["design-deliverable"],
      order: { jobs: [job] } });
    expect(await marketingTalkShut(store, r.client, about(OTHER)))
      .toBeNull();
    expect(await marketingTalkShut(store, r.client, about(JOB)))
      .not.toBeNull();
  });
});

describe("an order road's delivery", () => {
  it("waits on a talk that names a job of the order", async () => {
    const r = await rig();
    const store = r.host.ports.store;
    const made = await store.create(r.client, "job", { client: r.client,
      number: JOB, n: 1, kind: "website", title: "Order", order: "o1",
      openedBy: { kind: "system", id: "test" }, openedAt: AT });
    expect(made.ok, JSON.stringify(made)).toBe(true);
    await talk(store, r.client, { jobNumber: JOB });
    const held = (order: string) =>
      marketingTalkHold(store, r.client, undefined, order);
    expect(await held("o1")).toContain("talk-m");
    expect(await held("o2")).toBeNull();
  });
});

describe("a seat's release", () => {
  it("waits on an open talk about the document", async () => {
    const r = await peopleRig();
    const store = r.host.ports.store;
    await storePlanDocs(r, ["client-brief"]);
    await talk(store, r.client, ref("client-brief"));
    const step = { kind: "release", by: "account-manager",
      artifact: "client-brief", version: 1 };
    const run = () => marketingSeatReleases({ store }, { client: r.client,
      today: "2026-12-06", level: 0, major: false } as never,
    [step as never]);
    expect(await run()).toEqual({ released: 0, refused: [] });
    const g: any = await store.get(r.client, "consult", "talk-m");
    await store.replace(r.client, "consult", { ...g.record,
      state: "confirmed", answer: "Yes.", answeredAt: AT }, g.version);
    const after = await run();
    expect(after.released + after.refused.length).toBe(1);
  });
});

describe("a publish that dies after the platform took it", () => {
  it("is done once", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const before = h.conn.actedCount();
    const real = h.s.transaction.bind(h.s);
    let dies = false, crashed = false;
    const to = h.host.ports.connector;
    const publish = to.publish.bind(to);
    to.publish = async (...x: Parameters<typeof publish>) => {
      const out = await publish(...x);
      dies = true;
      return out;
    };
    h.s.transaction = (async (c: string, f: never) => {
      if (dies) {
        dies = false;
        crashed = true;
        throw new Error("died after publishing");
      }
      return real(c, f);
    }) as never;
    await h.worker.runClient({ client: h.client }).catch(() => null);
    h.host.test.clock.set("2026-12-09T09:00:00Z");
    await h.worker.runClient({ client: h.client });
    expect(h.conn.actedCount()).toBe(before + 1);
    expect(crashed).toBe(true);
  });
});
