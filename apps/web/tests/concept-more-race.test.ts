// "None of these" and a pick at the same moment: one is taken, the other
// is told why, whichever got there first.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { moreConcepts, pickConcept } from
  "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews, shownPrint } from "./concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const filed = async (name: "concept-pick" | "concept-more") => {
  const l = await w.kit.ports.store.list(CLIENT, name);
  return l.ok ? l.records.length : -1;
};

describe("one choice for one set of ideas", () => {
  it("takes either the pick or the ask for new ones, never both",
    async () => {
      const [more, pick] = await Promise.all([
        moreConcepts(w.owner, CLIENT, w.orderId, "x"),
        pickConcept(w.owner, CLIENT, w.orderId,
          { concept: "idea-3", comments: "",
  print: shownPrint("idea-3") })]);
      expect([more.ok, pick.ok].filter(Boolean)).toHaveLength(1);
      expect(more.ok ? pick : more).toMatchObject(
        { code: more.ok ? "remaking" : "already-picked" });
      expect([await filed("concept-pick"), await filed("concept-more")])
        .toEqual(more.ok ? [0, 1] : [1, 0]);
    });
});
