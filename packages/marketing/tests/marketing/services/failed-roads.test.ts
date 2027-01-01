// A thrown call says that the service failed, on the intake road and on
// the gate road alike.
import { dueTimes } from "./pointed-host";
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it, vi } from "vitest";
import { marketingGateTalksTakeUp }
  from "../../../src/marketing/services/talks-gate-take-up";
import {
  marketingIntakeAsked, marketingIntakeJudged,
} from "../../../src/marketing/services/talks-n";
import { marketingStoreTalks } from "../../../src/marketing/services/talks-n";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";

const C = "c1", AT = "2026-12-25T09:00:00.000Z";
const down = async () => { throw new Error("the service is down"); };
const texts = async (store: ReturnType<typeof marketingMemoryStore>) => {
  const got = await store.list(C, "consult");
  return got.ok ? got.records.flatMap((r) =>
    (r.record as { turns: { text: string }[] }).turns.map((t) => t.text)) : [];
};
const SERVICE = /gave no answer: the service failed/;

describe("a call that threw", () => {
  it("says so on the gate road", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = marketingMemoryStore();
    await marketingStoreTalks(store, C).put(marketingTalkOpen({ id: "g:ed",
      client: C, channel: "reader-panel", opener: "arabic-editor",
      to: "copywriter", question: "The line reads badly." }, AT));
    const seats = { ...pointedSeats({ rule: down, have: down }),
      seen: () => ({ brief: "b", client: "c", work: "w" }) };
    await marketingGateTalksTakeUp(store, C, seats as never,
      dueTimes("2026-12-26T09:00:00.000Z")(store)).catch(() => 0);
    const said = await texts(store);
    expect(said.some((t) => SERVICE.test(t))).toBe(true);
    expect(said.join()).not.toMatch(/gave no words/);
  });
  it("says so on the intake road", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = marketingMemoryStore();
    const ruler = { rule: down, have: down };
    for (let n = 1; n <= 4; n += 1) {
      const c = { client: C, order: "ord-1", at: AT };
      await marketingIntakeAsked(store, { work: 1, ...c, words: `v${n}` });
      await marketingIntakeJudged(store, { work: 1, ...c, enough: false,
        words: "Still no audience.", gaps: ["no audience is named"],
        draft: "D", said: [] }, ruler as never).catch(() => undefined);
    }
    const said = await texts(store);
    expect(said.some((t) => SERVICE.test(t))).toBe(true);
    expect(said.join()).not.toMatch(/gave no words/);
  });
});
