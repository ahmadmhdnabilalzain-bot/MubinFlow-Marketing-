// The team's row says why a talk is asked again: a manager who owes an
// answer to a side still asking is not one who said nothing (5dp).
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUp,
  marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingTalksWake }
  from "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";

describe("a talk past three rulings, woken", () => {
  it("tells the team the side still asks", async () => {
    let n = 0;
    const open = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
      channel: "consult", opener: "copywriter", to: "creative-director",
      askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT);
    const t = await marketingTalkUp(marketingTalkForced(open), pointedSeats({
      rule: async () => "The first.",
      have: async (who: string) => who === open.to
        ? { confirmed: false, words: `Which one, ${n += 1}?` }
        : { confirmed: true, words: "Kept." },
    }), () => AT, () => undefined);
    const { ports: { store } } = await m2aRig();
    await store.create(CLIENT, "consult", t);
    await marketingTalksWake(store, CLIENT, marketingTalkWakeAt(t)!,
      { consult: async () => undefined });
    const rows = await store.list(CLIENT, "alarm");
    const said = JSON.stringify(rows.ok ? rows.records : []);
    expect(said).toContain(`${open.to} still asks about the ruling`);
    expect(said).not.toContain("said nothing");
  });
});
