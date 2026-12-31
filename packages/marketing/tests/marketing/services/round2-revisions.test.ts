// The allowance of revisions is checked inside the write, so two asked
// at once cannot both pass it.
import { describe, expect, it } from "vitest";
import {
  marketingChanges, marketingRequestRevision,
} from "../../../src/marketing";
import { fx, uid } from "../kit";
import { paidOrder } from "./paid-kit";
import { peopleRig, setSwitch, storePost } from "./people-kit";

/** Ninety thousand characters of the client's own. */
const LONG = "Start again, please. ".repeat(4_300).trim();
describe("two full reworks asked at once on an allowance of one", () => {
  it("takes one and offers the other as a new order", async () => {
    const r = await peopleRig();
    await setSwitch(r, { planApproved: false });
    for (const n of [901, 902, 903, 904]) {
      const w = await r.host.ports.store.create(r.client, "post", fx("post",
        r.client, { id: uid(n), state: "ready",
          dueAt: "2026-12-10T06:00:00Z" }));
      if (!w.ok) throw new Error(w.message);
    }
    await paidOrder(r, { package: 1 });
    // two of the package's three reworks are used already
    for (const n of [903, 904]) {
      const w = await r.host.ports.store.create(r.client, "client-change", {
        id: uid(n - 600), client: r.client, by: { userId: "u-owner-1",
          name: "Sam Owner", role: "client-owner" }, about: { type: "piece",
          post: uid(n), action: uid(n - 100) }, revision: "full",
        wordsData: "again", at: "2026-12-09T06:00:00Z" } as never);
      if (!w.ok) throw new Error(w.message);
    }
    const acts = [await storePost(r, 1), await storePost(r, 2)];
    const changes = marketingChanges(r.ports as never);
    const ask = (n: number) => marketingRequestRevision(
      { store: r.host.ports.store, changes }, { client: r.client,
        period: "2026-12-01-31d", piece: uid(900 + n), id: uid(600 + n),
        action: acts[n - 1]!.id, session: r.owner, chosen: "full",
        words: LONG });
    const got = await Promise.all([ask(1), ask(2)]);
    expect(got.map((g) => g.ok).sort()).toEqual([false, true]);
    expect(got.find((g) => !g.ok)).toMatchObject(
      { code: "request-routing" });
    const kept = await r.host.ports.store.list(r.client, "client-change");
    expect(kept.ok && kept.records).toHaveLength(3);
    expect(JSON.stringify(kept.ok && kept.records)).toContain(LONG);
  });
});
