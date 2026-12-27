import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptsOf, pickConcept } from
  "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";

// A pick covers only the picture the page showed.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the pick carries the print of the picture shown", () => {
  it("is refused for any other print, taken for that one", async () => {
    const v = await conceptsOf(w.owner, CLIENT, w.orderId);
    if (!v.ok) throw new Error(v.message);
    const shown = v.value.concepts.find((c) => c.id === "idea-3")!;
    expect(shown.print).toMatch(/^[0-9a-f]{64}$/);
    const pick = (print: string) => pickConcept(w.owner, CLIENT,
      w.orderId, { concept: "idea-3", comments: "", print });
    expect(await pick("0".repeat(64)))
      .toMatchObject({ ok: false, code: "changed" });
    const none = await w.kit.ports.store.get(CLIENT, "concept-pick",
      w.job);
    expect(none.ok).toBe(false);
    expect(await pick(shown.print!)).toMatchObject({ ok: true });
    const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
    expect(g.ok && g.record.print).toBe(shown.print);
  });
});
