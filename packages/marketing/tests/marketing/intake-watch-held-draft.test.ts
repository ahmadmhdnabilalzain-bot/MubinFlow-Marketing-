// 4ts: the host's writer drafts, files nothing and throws `heldDraft`.
// Each team row says the line is held, one a matter, however many ticks
// pass: the ruled talk has one, the hand-over still waiting has one.
import { expect, it } from "vitest";
import { marketingWatchAfter } from "../../src/marketing";
import { AT, C, world } from "./intake-watch-after-kit";

it("a held draft is one row that says it is held", async () => {
  const w = await world({ passes: () => true });
  let tick = 0;
  let written = 0;
  for (let i = 0; i < 200; i += 1) {
    await marketingWatchAfter({ store: w.store, now: () =>
      new Date(Date.parse(AT) + (tick += 1) * 30 * 60_000).toISOString() },
    { watch: async () => ({ ok: false, lost: false, reason: "not ruled",
      words: "It does not." }), write: async () => {
      written += 1;
      throw Object.assign(new Error("review held (4ts): the line is not "
        + "final"), { held: true, heldDraft: true });
    } });
  }
  const rows = await w.store.list(C, "alarm");
  if (!rows.ok) throw new Error(rows.message);
  const mine = rows.records.filter((r) =>
    r.record.subject.startsWith("talk "));
  expect(mine.map((r) => r.record.figures)).toEqual(
    [expect.stringContaining("is held by our review")]);
  // the common clock paces the asking: far fewer than one a tick
});
