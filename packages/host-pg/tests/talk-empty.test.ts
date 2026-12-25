// A talk with no turns is the record from before the talk rule: read,
// never written. Both stores refuse it where it is written.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, type MarketingStore,
} from "../../marketing/src/marketing";
import { freshHost } from "./kit";

const CLIENT = "demo-bakery";
const ID = "00000000-0000-4000-8000-00000000000a";
const AT = "2026-12-21T09:00:00.000Z";
/** The shape written before 25 December 2026. */
const old = { id: ID, client: CLIENT, asker: "copywriter",
  to: "project-manager", askerTask: ID, consultTask: ID, n: 1,
  question: "Warm?", state: "open", askedAt: AT };
const empty = { ...old, channel: "consult", turns: [] };

/** A store that holds one old record, put there as it was then. */
const STORES: [string, () => Promise<MarketingStore>][] = [
  ["memory", async () => {
    let then = true;
    const s = marketingMemoryStore({ replaying: () => then });
    expect((await s.create(CLIENT, "consult", empty as never)).ok)
      .toBe(true);
    then = false;
    return s;
  }],
  ["postgres", async () => {
    const { host, db } = await freshHost();
    await db.query("insert into records (client, collection, key, "
      + "version, record) values ($1, 'consult', $2, 1, $3)",
    [CLIENT, ID, JSON.stringify(old)]);
    return host.ports.store;
  }],
];

describe.each(STORES)("an empty talk in the %s store", (_name, make) => {
  it("is refused when new", async () => {
    const s = await make();
    const w = await s.create(CLIENT, "consult",
      { ...empty, id: ID.replace(/a$/, "b") } as never);
    expect(w.ok ? "kept" : w.message).toMatch(/only read/);
  });
  it("is read when old", async () => {
    const got = await (await make()).get(CLIENT, "consult", ID);
    expect(got.ok && got.record).toMatchObject({ turns: [],
      state: "open" });
  });
  it("is written again only to mark it settled", async () => {
    const s = await make();
    const got = await s.get(CLIENT, "consult", ID);
    if (!got.ok) throw new Error(got.message);
    const settled = { ...got.record, settledBy: "talk-1" };
    expect((await s.replace(CLIENT, "consult", settled, got.version)).ok)
      .toBe(true);
    const back = await s.get(CLIENT, "consult", ID);
    expect(back.ok && back.record).toMatchObject({ turns: [],
      settledBy: "talk-1" });
    expect((await s.create(CLIENT, "consult",
      { ...settled, id: ID.replace(/a$/, "d") })).ok).toBe(false);
  });
  it("is not written back, and no new one passes as it", async () => {
    const s = await make();
    const got = await s.get(CLIENT, "consult", ID);
    if (!got.ok) throw new Error(got.message);
    const back = await s.replace(CLIENT, "consult", got.record,
      got.version);
    expect(back.ok ? "kept" : back.message).toMatch(/only read/);
    const tx = await s.transaction(CLIENT, (h) =>
      h.create(CLIENT, "consult", { ...got.record,
        id: ID.replace(/a$/, "c") }));
    expect(tx.ok).toBe(false);
  });
});
