// The floor is a hard rule held by code: it stands above a manager's
// ruling, so "stands: true" never turns a fall into a pass.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import { floorRound } from "./talk-n-probes";

const YES = pointedSeats({
  rule: async () => ({ stands: true, words: "It stands." }),
  have: async (who: string) => ({ confirmed: true,
    words: `${who} has the ruling.` }) });

describe("a floor talk ruled to stand", () => {
  it("leaves the verdict held where ours falls short", async () => {
    const talks = marketingTalkMemory();
    let last = await floorRound(1, 5, { talks, seats: YES });
    for (const n of [2, 3]) {
      last = await floorRound(n, 5, { talks, seats: YES });
    }
    expect([last.talk!.stands, last.talk!.state])
      .toEqual([true, "confirmed"]);
    expect(last.falls.length).toBeGreaterThan(0);
    expect(last.outcome).toBe("held");
  });
});
