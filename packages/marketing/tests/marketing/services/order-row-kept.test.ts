// A question raised in a step is not lost with the step: refused or
// failed, it is on file afterwards, and one matter has one row.
import { afterEach, describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOk, marketingRefuse,
} from "../../../src/marketing";
import { marketingAskOrder }
  from "../../../src/marketing/services/order-of";
import { marketingUnchanged }
  from "../../../src/marketing/services/changes-unchanged";
import { marketingSentBackSettled }
  from "../../../src/marketing/services/sent-back-settled";
import { CLIENT, m2aRig, RIG, storeDoc } from "./m2a-kit";

const J1 = "C-0001-J001", J2 = "C-0001-J002";
const CH = "11111111-1111-4111-8111-111111111111";
const AT = "2026-12-06T09:00:00.000Z";
afterEach(() => { RIG.job = undefined; });

const rows = async (store: any, client = CLIENT) => (await store.list(
  client, "alarm", (a: any) => a.subject.startsWith("order ")))
  .records.map((r: any) => r.record.subject);

describe("a question raised in a step", () => {
  const ends = {
    "is refused": async () => marketingRefuse("not-found", "no"),
    "throws": async () => { throw new Error("no"); },
    "goes through": async () => marketingOk(),
  };
  it.each(Object.entries(ends))("is one row where the step %s",
    async (_n, end) => {
      const store = marketingMemoryStore();
      for (let i = 0; i < 2; i += 1) {
        await store.transaction(CLIENT, async (tx) => {
          await marketingAskOrder(tx as never, CLIENT, "order x y",
            [J1, J2], AT);
          return end();
        });
      }
      expect(await rows(store)).toEqual(["order x y"]);
    });
});

/** Two orders, each with a copy of one name sent back with the words. */
async function two(about: object) {
  const r = await m2aRig({ paid: false });
  for (const [n, job] of [J1, J2].entries()) {
    await r.ports.store.create(CLIENT, "job", { client: CLIENT,
      number: job, n: n + 1, kind: "website", title: "Order",
      openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
    RIG.job = job;
    await storeDoc(r, "copy-deliverable", 1, "changes-requested", {},
      CLIENT, false, undefined, { key: "k1" });
  }
  const made = await r.ports.store.create(CLIENT, "client-change", {
    id: CH, client: CLIENT, by: { userId: "u", name: "Sam Owner",
      role: "client-owner" }, about, wordsData: "words", at: AT } as never);
  expect(made.ok ? "" : made.message).toBe("");
  return r.ports.store;
}

describe("a maker's part that cannot be told", () => {
  it("unchanged: refused, and the question is on file", async () => {
    const store = await two({ type: "piece",
      post: "22222222-2222-4222-8222-222222222222",
      action: "33333333-3333-4333-8333-333333333333",
      returned: [{ artifact: "copy-deliverable", version: 1,
        key: "k1" }] });
    const got = await store.transaction(CLIENT, async (tx) =>
      marketingUnchanged(tx, { client: CLIENT, version: 1, key: "k1",
        artifact: "copy-deliverable", reason: "r", at: AT }) as never);
    expect(got.ok).toBe(false);
    expect((await rows(store)).length).toBe(1);
  });

  it("a settled row: nothing given back, the question on file",
    async () => {
      const store = await two({ type: "document",
        artifact: "copy-deliverable", version: 1, key: "k1",
        was: { status: "signed-off" } });
      const got = await store.transaction(CLIENT, async (tx) =>
        await marketingSentBackSettled(tx, CLIENT,
          `sent-back ${CH} copy-deliverable`, { at: AT } as never)
          ? marketingOk() : marketingRefuse("store", "not given back"));
      expect(got.ok).toBe(false);
      expect((await rows(store)).length).toBe(1);
    });
});
