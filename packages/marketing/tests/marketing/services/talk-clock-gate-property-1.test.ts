// The clock on the gate road: random runs over five days, seeds 1 to 100,
// every other one with the process dying inside a call. The road's state is
// in the store, so each pass is a restart.
import { expect, it } from "vitest";
import { sweep } from "./talk-clock-property-runs";

it("gate road: seeds 1 to 100 keep every clock", async () => {
  expect(await sweep("gate", 1, 100)).toBe("no run fails");
}, 170_000);
