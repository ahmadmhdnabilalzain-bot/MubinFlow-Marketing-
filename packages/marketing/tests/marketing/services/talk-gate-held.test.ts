// A release gate's talk that no further call can move is told to the
// account manager, once, whatever ran it.
import { dueTimes } from "./pointed-host";
import { pointed, pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkDue, marketingTalkEvent, marketingTalkForced,
  marketingTalkMemory, marketingTalkOpen, marketingTalkUnheard,
  marketingTalkUp,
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

const tick = dueTimes(LATER);
const SEEN = () => ({ brief: "b", client: "c", work: "w" });

async function sweep(seats: { rule: () => Promise<unknown>;
  have: () => Promise<{ confirmed: boolean; words: string }> }) {
  const all = { ...pointedSeats(seats), seen: SEEN };
  const store = marketingMemoryStore();
  await marketingStoreTalks(store, C).put(marketingTalkOpen({ id: "g:ed",
    client: C, channel: "reader-panel", opener: "arabic-editor",
    to: "copywriter", question: "The line reads badly." }, AT));
  for (let n = 0; n < 10; n += 1) {
    await marketingGateTalksTakeUp(store, C, all as never, tick(store))
      .catch(() => 0);
  }
  const l = await store.list(C, "alarm");
  return l.ok ? l.records.map((x) => [x.record.kind, x.record.owner]) : [];
}
const TOLD = [["talk-held", "account-manager"]];
const yes = async () => pointed("receipt",
  { confirmed: true, words: "Noted." });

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

const off = async () => pointed("ruling",
  { stands: false, words: "Held." });
const told = async (store: ReturnType<typeof marketingMemoryStore>) => {
  const l = await store.list(C, "alarm");
  return l.ok ? l.records.map((x) => [x.record.kind, x.record.owner]) : [];
};

describe("a gate talk ruled as not standing", () => {
  it("keeps the act owed and tells the account manager once", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    await shelf.put(marketingTalkOpen({ id: "g:ed", client: C,
      channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT));
    let calls = 0;
    const seats = { have: yes, seen: SEEN, rule: async () => {
      calls += 1;
      return off();
    } };
    for (let n = 0; n < 10; n += 1) {
      await marketingGateTalksTakeUp(store, C, seats as never, tick(store));
    }
    const t = (await shelf.get("g:ed"))!;
    expect([t.state, marketingTalkDue(t)]).toEqual(["confirmed", true]);
    expect(calls).toBe(1);
    expect(await told(store)).toEqual(TOLD);
  });
  it("tells of one a run left owed", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    await shelf.put(await marketingTalkUp(marketingTalkForced(
      marketingTalkOpen({ id: "g:ed", client: C, channel: "reader-panel",
        opener: "arabic-editor", to: "copywriter",
        question: "The line reads badly." }, AT)),
    { rule: off, have: yes }, () => AT, shelf.put));
    await marketingGateTalksTakeUp(store, C,
      { rule: off, have: yes } as never, LATER);
    expect(await told(store)).toEqual(TOLD);
  });
});

describe("a talk that has a ruling", () => {
  const ruled = async () => marketingTalkUp(marketingTalkForced(
    marketingTalkOpen({ id: "g:ed", client: C, channel: "reader-panel",
      opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT)),
  { rule: off, have: yes }, () => AT, () => undefined);
  const other = marketingTalkOpen({ id: "g:ed", client: C,
    channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
    question: "Another line." }, LATER);

  for (const [name, shelf] of [["memory", marketingTalkMemory()],
    ["store", marketingStoreTalks(marketingMemoryStore(), C)]] as const) {
    it(`is not replaced on the ${name} shelf`, async () => {
      const t = await ruled();
      await shelf.put(t);
      await expect(async () => shelf.put(other)).rejects
        .toThrow("has a ruling");
      expect(await shelf.get("g:ed")).toEqual(t);
      await shelf.put(marketingTalkEvent(t, "copywriter", "Noted.", LATER));
    });
  }
});

describe("a woken side whose words are none", () => {
  it.each(["-", "{}", "false"])("is noted as unanswered: %s",
    async (words) => {
      const store = marketingMemoryStore();
      const shelf = marketingStoreTalks(store, C);
      let t = marketingTalkOpen({ id: "g:ed", client: C,
        channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
        question: "The line reads badly.", answered: "I changed it." }, AT);
      for (let n = 0; n < 3; n += 1) {
        t = marketingTalkUnheard(t, "arabic-editor", AT);
      }
      await shelf.put(t);
      const seats = { rule: off, have: yes,
        word: async () => ({ confirmed: true, words }) };
      await marketingGateTalksTakeUp(store, C, seats as never, tick(store));
      const after = (await shelf.get("g:ed"))!;
      expect(after.state).toBe("answered");
      expect(after.turns.filter((x) => x.kind === "confirm")).toEqual([]);
      expect(after.turns.length).toBeGreaterThan(t.turns.length + 1);
    });
});

describe("a gate talk whose manager says nothing", () => {
  it("fails no sweep", async () => {
    const all = { ...pointedSeats({ rule: async () => "", have: yes }),
      seen: SEEN };
    const store = marketingMemoryStore();
    await marketingStoreTalks(store, C).put(marketingTalkForced(
      marketingTalkOpen({ id: "g:ed", client: C, channel: "reader-panel",
        opener: "arabic-editor", to: "copywriter",
        question: "The line reads badly." }, AT)));
    const out: unknown[] = [];
    for (let n = 0; n < 6; n += 1) {
      out.push(await marketingGateTalksTakeUp(store, C, all as never,
        tick(store)).catch((e: Error) => e.message));
    }
    expect(out.filter((x) => typeof x === "string")).toEqual([]);
  });
});
