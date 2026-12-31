// A talk that has a ruling is never written over, by any caller: both
// stores refuse a replace that drops or changes what was said.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUp,
} from "../../engine/src/marketing";
import { pointedSeats } from "../../../tools/lib/points-testkit.mjs";
import {
  marketingMemoryStore, type MarketingStore,
} from "../../marketing/src/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery";
const AT = "2026-12-21T09:00:00.000Z";
const ruled = () => marketingTalkUp(marketingTalkForced(marketingTalkOpen({
  id: "g:ed", client: C, channel: "reader-panel", opener: "arabic-editor",
  to: "copywriter", question: "The line reads badly." }, AT)),
pointedSeats({
  rule: async () => ({ stands: false, words: "Say it plainly." }),
  have: async () => ({ confirmed: true, words: "I have it." }) }),
() => AT, () => undefined);

const STORES: [string, () => Promise<MarketingStore>][] = [
  ["memory", async () => marketingMemoryStore()],
  ["postgres", async () => (await freshHost()).host.ports.store],
];

describe.each(STORES)("a ruled talk in the %s store", (_name, make) => {
  const kept = async () => {
    const s = await make();
    const t = await ruled();
    expect((await s.create(C, "consult", t)).ok).toBe(true);
    return { s, t };
  };
  it("is refused a replace that drops a turn", async () => {
    const { s, t } = await kept();
    const w = await s.replace(C, "consult",
      { ...t, turns: t.turns!.slice(0, 1) }, 1);
    expect(w.ok ? "written" : w.message).toContain("has a ruling");
  });
  it("is refused a replace that changes what was said", async () => {
    const { s, t } = await kept();
    const turns = t.turns!.map((x, i) =>
      i ? x : { ...x, text: "Another matter." });
    const w = await s.transaction(C, (h) =>
      h.replace(C, "consult", { ...t, turns }, 1));
    expect(w.ok ? "written" : w.message).toContain("has a ruling");
  });
  it("takes a turn added after what was said", async () => {
    const { s, t } = await kept();
    const turns = [...t.turns!, { ...t.turns!.at(-1)!, kind: "event" as const,
      text: "Noted." }];
    expect((await s.replace(C, "consult", { ...t, turns }, 1)).ok).toBe(true);
  });
});
