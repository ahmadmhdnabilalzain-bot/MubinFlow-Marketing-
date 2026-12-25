// A release gate's talk that no further call can move is told to the
// account manager, once, whatever ran it.
import { marketingTalkOpen } from "@payroll/engine/marketing";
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
