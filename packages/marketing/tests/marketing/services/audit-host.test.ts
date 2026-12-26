// Audit: requests sent twice, records read once, files gone missing.
import { tryCounter } from "../try-counter-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingDecide, marketingFileSupport,
  marketingMemoryStore, marketingRequestRevision,
} from "../../../src/marketing";
import { syncAssetStep }
  from "../../../src/marketing/services/sync-asset";
import { fx, uid } from "./kit";
import { paidOrder } from "./paid-kit";
import { peopleRig, setSwitch } from "./people-kit";

const PERIOD = "2026-12-01-31d";

describe("one revision request sent again", () => {
  it("answers as before and opens no new order", async () => {
    const r = await peopleRig();
    await setSwitch(r, { planApproved: false });
    await paidOrder(r, { package: 1 });
    const store = r.host.ports.store as any;
    await store.create(r.client, "post", fx("post", r.client,
      { id: uid(700), state: "ready", dueAt: "2026-12-08T06:00:00Z" }));
    const changes = { ask: async (i: any) => store.create(r.client,
      "client-change", { id: i.id, client: r.client, by: { userId: "u",
        name: "Owner", role: "client-owner" }, about: { type: "piece",
        post: uid(700), action: uid(800) }, revision: i.revision,
      wordsData: i.wordsData, at: "2026-12-09T06:00:00Z" }) };
    const ask = () => marketingRequestRevision({ store,
      changes: changes as never }, { client: r.client, period: PERIOD,
      piece: uid(700), action: uid(800), words: "redo it all",
      id: uid(400), session: "s", chosen: "full" });
    expect(await ask()).toMatchObject({ ok: true, kind: "full" });
    expect(await ask()).toMatchObject({ ok: true, kind: "full" });
    const o = await store.list(r.client, "revision-order");
    expect(o.records).toHaveLength(0);
  });
});

const OP = "operator-own";
const support = async () => {
  const store = marketingMemoryStore();
  const env = { limit: tryCounter(), store, fallbackClient: OP,
    now: () => "2026-12-20T09:00:00.000Z" };
  await store.create(OP, "client-number", { client: OP, n: 1, owner: OP,
    at: env.now() });
  const file = () => marketingFileSupport(env, { client: null,
    topic: "payment", visitor: "v-1", email: "client@placeholder.example",
    message: "Please refund me", lang: "en" });
  return { store, env, file };
};
const messages = async (w: { store: any }, reason: string) => {
  const m = await w.store.list(OP, "client-message");
  return m.records.map((x: any) => x.record)
    .filter((x: any) => x.reason === reason);
};

describe("two owner decisions at once", () => {
  it("sends the answer that is filed, and only it", async () => {
    const w = await support();
    const f = await w.file();
    await marketingAnswerSupport(w.env, async () => ({ ok: true,
      en: "I see.", ar: "فهمت.", settled: false }));
    const decision = `od-${f.ok ? f.entry.id : ""}`;
    // the first to write the message is the slowest to file its answer
    let slow = true;
    const create = w.store.create.bind(w.store);
    const store = { ...w.store, get: w.store.get.bind(w.store),
      transaction: w.store.transaction.bind(w.store),
      create: async (c: string, k: any, rec: any) => {
        if (k === "owner-answer" && slow) {
          slow = false;
          await new Promise((done) => setTimeout(done, 15));
        }
        return create(c, k, rec);
      } };
    const go = (kind: "approve" | "decline") => marketingDecide(
      { ...w.env, store: store as never },
      { client: OP, decision, by: "owner-1", kind });
    const got = await Promise.all([go("approve"), go("decline")]);
    expect(got.filter((x) => x.ok)).toHaveLength(1);
    const won = got.find((x) => x.ok) as any;
    const sent = await messages(w, "owner-answer");
    expect(sent.map((x: any) => x.text)).toEqual([won.answer.text]);
  });
});

describe("support when a write or a read fails", () => {
  it("files the entry with its messages, or not at all", async () => {
    const w = await support();
    const real = w.store.transaction.bind(w.store);
    const create = w.store.create.bind(w.store);
    const fail = (c: any) => async (cl: string, k: string, r: unknown) =>
      k === "client-message" ? { ok: false, code: "write-failed",
        message: "down" } : c(cl, k as never, r);
    const env = { ...w.env, store: { ...w.store,
      list: w.store.list.bind(w.store), create: fail(create),
      transaction: (cl: string, fn: any) => real(cl, (tx) => fn({ ...tx,
        list: tx.list.bind(tx), create: fail(tx.create.bind(tx)) })) } };
    const r = await marketingFileSupport(env as never, { client: null,
      topic: "other", visitor: "v-1", email: "client@placeholder.example",
      message: "Hello", lang: "en" });
    expect(r.ok).toBe(false);
    const e = await w.store.list(OP, "support-entry");
    expect(e.ok && e.records.length).toBe(0);
  });
  it("drafts nothing while the replies cannot be read", async () => {
    const w = await support();
    await w.file();
    let drafts = 0;
    const store = { ...w.store,
      operatorViewClientIds: w.store.operatorViewClientIds.bind(w.store),
      list: async (c: string, k: any, f?: any) => k === "support-reply"
        ? { ok: false, code: "read-failed", message: "down" }
        : w.store.list(c, k, f) };
    await marketingAnswerSupport({ ...w.env, store } as never, async () => {
      drafts += 1;
      return { ok: true, en: "a", ar: "ب", settled: true };
    });
    expect(drafts).toBe(0);
  });
});

describe("a library asset whose post is gone", () => {
  it("does not stop the sweep", () => {
    const a: any = fx("media-asset", "demo-bakery", { id: uid(1),
      state: "scheduled", usedIn: [uid(9), uid(10)],
      destinations: [{ platform: "instagram", placement: "feed",
        file: "f/a.jpg" }] });
    const post = { platform: "instagram", state: "public",
      platformPostId: "p1", dueAt: "2026-12-01T00:00:00Z" };
    const run = () => syncAssetStep(a, { today: "2026-12-02",
      masterKeptDays: 30, posts: new Map([[uid(10), post as never]]),
      retention: new Map() });
    expect(run).not.toThrow();
  });
});
