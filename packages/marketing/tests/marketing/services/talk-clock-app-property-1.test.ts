// The clock on the app road: random runs over five days, seeds 1 to 40,
// every other one with the process dying inside a call. The road's state is
// in the store, so each pass is a restart.
import { expect, it } from "vitest";
import { sweep } from "./talk-clock-property-runs";

it("app road: seeds 1 to 40 keep every clock", async () => {
  expect(await sweep("app", 1, 40)).toBe("no run fails");
}, 170_000);
