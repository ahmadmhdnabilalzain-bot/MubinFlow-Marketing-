// LEDGER 5dp: a record made from a client's words carries its order, and a
// ruling reads no other order's chat.
import { describe, expect, it, vi } from "vitest";
import { marketingChanges } from "../../../src/marketing";
import { marketingRequestRevision }
  from "../../../src/marketing/services/revisions";
import { marketingRoadLeft }
  from "../../../src/marketing/services/intake-road-again";
import { marketingRunAsked }
  from "../../../src/marketing/services/run-asked";
import { marketingRulerTodo }
  from "../../../src/marketing/services/talk-ruler-view";
import { fx, uid } from "../kit";
import { paidOrder } from "./paid-kit";
import { peopleRig, setSwitch, storePost } from "./people-kit";

vi.mock("../../../src/marketing/services/order-words", async (real) => ({
  ...await real<object>(),
  marketingOrderOfChange: async () =>
    (await import("../kit")).uid(77),
}));

const period = "2026-12-01-31d";
const ORDER = uid(77);
async function rigged() {
  const r = await peopleRig();
  await paidOrder(r, { package: 1 });
  await setSwitch(r, { planApproved: false });
  const store = r.host.ports.store as any;
  const post = fx("post", r.client, { id: uid(901), state: "ready",
    dueAt: "2026-12-08T06:00:00Z" });
  expect((await store.create(r.client, "post", post)).ok).toBe(true);
  const act = await storePost(r, 1);
  return { ...r, store, act, changes: marketingChanges(r.ports as any) };
}
const read = async (r: Awaited<ReturnType<typeof rigged>>, kind: string,
  id: string) => (await r.store.get(r.client, kind, id)).record;

describe("the order is written", () => {
  it("on a change the client asks for", async () => {
    const r = await rigged();
    const got = await r.changes.ask({ session: r.owner, client: r.client,
      id: uid(500), about: { type: "piece", action: r.act.id },
      wordsData: "The photo is too dark." });
    expect(got).toMatchObject({ ok: true });
    expect(await read(r, "client-change", uid(500)))
      .toMatchObject({ order: ORDER });
  });
  it("on a revision past the allowance", async () => {
    const r = await rigged();
    await r.store.create(r.client, "client-change", { id: uid(300),
      client: r.client, revision: "minor", wordsData: "words",
      by: { userId: "u-owner", name: "Owner", role: "client-owner" },
      about: { type: "piece", post: uid(901), action: uid(800) },
      at: "2026-12-09T06:00:00Z" });
    const answer = await marketingRequestRevision({ store: r.store,
      changes: { ask: async () => ({ ok: true }) } as never },
    { client: r.client, period, piece: uid(901), action: uid(800),
      words: "use a female voice", id: uid(400), session: "s" });
    expect(answer).toMatchObject({ code: "request-routing" });
    expect(await read(r, "revision-order", uid(400)))
      .toMatchObject({ order: ORDER });
  });
  it("on the request a sent-back post becomes", async () => {
    const made: object[] = [];
    await marketingRunAsked({ get: async () => ({ ok: true, record:
      { id: uid(1), by: {}, wordsData: "again", order: "order-7" } }),
    create: async (_c: string, _k: string, v: object) => {
      made.push(v); return { ok: true }; } } as never,
    "c1", `sent back ${uid(1)}`, 1, "2026-12-09T06:00:00Z");
    expect(made).toEqual([expect.objectContaining({ order: "order-7" })]);
  });
  it("among the earlier ones when an order is made again", () => {
    expect(marketingRoadLeft({ order: "w2", earlier: ["w1"], turns: [],
      safeRoad: { again: { words: [] } } } as never, "w3",
    "2026-12-09T06:00:00Z").earlier).toEqual(["w1", "w2"]);
  });
});

describe("an intake talk with no signed brief", () => {
  it("lists its own order's form, no other's", async () => {
    const db: Record<string, object[]> = {
      job: [{ number: "J1", order: "w1" }],
      "intake-chat": [{ client: "c1", order: "w1", turns: [],
        brief: { goal: "OWN" } }, { client: "c1", order: "w2", turns: [],
        brief: { goal: "OTHER" } }] };
    const store = { get: async () => ({ ok: false, code: "not-found" }),
      create: async () => ({ ok: true }),
      list: async (_c: string, k: string, keep?: (r: never) => boolean) => ({
        ok: true, records: (db[k] ?? []).filter((x) => !keep
          || keep(x as never)).map((record) => ({ record })) }) };
    const text = await marketingRulerTodo(store as never, { id: "t1",
      client: "c1", jobNumber: "J1", channel: "intake-watch",
      asker: "account-manager", to: "client-onboarding", askerTask: "t1",
      question: "Is it enough?", turns: [] } as never, "Rule.");
    expect(text).toContain("OWN");
    expect(text).not.toContain("OTHER");
  });
});
