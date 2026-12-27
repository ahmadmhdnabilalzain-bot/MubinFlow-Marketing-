// A double click, two tabs, and a pick while new ideas are being made:
// exactly one card is picked, or none, and the client is told why.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptsOf, moreConcepts, pickConcept } from
  "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews, shownPrint } from "./concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const pick = (concept: string) => pickConcept(w.owner, CLIENT,
  w.orderId, { concept, comments: "",
  print: shownPrint(concept) });
const filed = async () => {
  const l = await w.kit.ports.store.list(CLIENT, "concept-pick");
  return l.ok ? l.records.map((r) => r.record.pick) : [];
};
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("exactly one card is picked", () => {
  it("takes no pick while new ideas are being made", async () => {
    expect((await moreConcepts(w.owner, CLIENT, w.orderId, "x")).ok)
      .toBe(true);
    expect(await pick("idea-3")).toMatchObject(
      { ok: false, code: "remaking" });
    expect(await filed()).toEqual([]);
    await seedPreviews(w.kit, w.job, 41);
  });
  it("a double click and a second tab: one card is picked", async () => {
    const asked = ["idea-1", "idea-1", "idea-5"];
    const all = await Promise.all(asked.map((c) => pick(c)));
    const [card] = await filed();
    expect(await filed()).toHaveLength(1);
    all.forEach((r, i) => expect(r).toMatchObject(asked[i] === card
      ? { ok: true } : { ok: false, code: "already-picked" }));
  });
  it("the same card clicked again changes nothing", async () => {
    const [card] = await filed();
    expect((await pick(card!)).ok).toBe(true);
    expect(await filed()).toEqual([card]);
    const v = await conceptsOf(w.owner, CLIENT, w.orderId);
    expect(v.ok && v.value.pick?.concept).toBe(card);
  });
});
