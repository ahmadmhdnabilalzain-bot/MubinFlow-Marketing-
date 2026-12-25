// A release gate's talk that no further call can move is told to the
// account manager, once, whatever ran it.
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkForced,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingGateTalksTakeUp,
} from "../../../src/marketing/services/talks-gate-take-up";
import { marketingStoreTalks } from "../../../src/marketing/services/talks-n";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";

const C = "c1";
const AT = "2026-12-25T09:00:00.000Z";
const LATER = "2026-12-26T09:00:00.000Z";

async function sweep(seats: { rule: () => Promise<unknown>;
  have: () => Promise<{ confirmed: boolean; words: string }> }) {
  const store = marketingMemoryStore();
  await marketingStoreTalks(store, C).put(marketingTalkOpen({ id: "g:ed",
    client: C, channel: "reader-panel", opener: "arabic-editor",
    to: "copywriter", question: "The line reads badly." }, AT));
  for (let n = 0; n < 10; n += 1) {
    await marketingGateTalksTakeUp(store, C, seats as never, LATER)
      .catch(() => 0);
  }
  const l = await store.list(C, "alarm");
  return l.ok ? l.records.map((x) => [x.record.kind, x.record.owner]) : [];
}
const TOLD = [["talk-held", "account-manager"]];
const yes = async () => ({ confirmed: true, words: "Noted." });

describe("a gate talk that cannot move", () => {
  it("is told when a side says nothing", async () => {
    expect(await sweep({ rule: async () => "Held.",
      have: async () => ({ confirmed: true, words: " " }) })).toEqual(TOLD);
  });
  it("is told when the ruler gives no flag", async () => {
    expect(await sweep({ rule: async () => ({ words: "Held." }),
      have: yes })).toEqual(TOLD);
  });
  it("is told when every ruling was refused", async () => {
    expect(await sweep({ rule: async () => "Held.",
      have: async () => ({ confirmed: false, words: "No." }) }))
      .toEqual(TOLD);
  });
  it("is not told while the talk closes", async () => {
    expect(await sweep({ rule: async () => "Held.", have: yes }))
      .toEqual([]);
  });
});

describe("a gate talk ruled as not standing", () => {
  it("has its act on record: the held text stays out", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    await shelf.put(marketingTalkOpen({ id: "g:ed", client: C,
      channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT));
    let calls = 0;
    const seats = { rule: async () => {
      calls += 1;
      return { stands: false, words: "Held." };
    }, have: yes };
    for (let n = 0; n < 10; n += 1) {
      await marketingGateTalksTakeUp(store, C, seats as never, LATER);
    }
    const t = (await shelf.get("g:ed"))!;
    expect([t.state, marketingTalkDue(t)]).toEqual(["confirmed", false]);
    expect(calls).toBe(1);
    expect(t.turns!.filter((x) => x.kind === "event").at(-1)!.text)
      .toContain("stays out of what goes out");
  });
  it("is filed for one a stopped run left confirmed and due", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    let t = marketingTalkForced(marketingTalkOpen({ id: "g:ed", client: C,
      channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT));
    const ok = (m: ReturnType<typeof marketingTalkRule>) => {
      if (!m.ok) throw new Error(m.why);
      return m.talk;
    };
    t = ok(marketingTalkRule(t, t.ruler!, "Held.", AT, false));
    for (const who of marketingTalkWaits(t)) {
      t = ok(marketingTalkConfirm(t, who, "Noted.", AT));
    }
    expect([t.state, marketingTalkDue(t)]).toEqual(["confirmed", true]);
    await shelf.put(t);
    await marketingGateTalksTakeUp(store, C, { rule: yes, have: yes } as never,
      LATER);
    expect(marketingTalkDue((await shelf.get("g:ed"))!)).toBe(false);
  });
});
