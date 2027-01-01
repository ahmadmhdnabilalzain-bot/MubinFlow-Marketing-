// The clock on the app road: random runs over five days, seeds 161 to 200,
// every other one with the process dying inside a call. The road's state is
// in the store, so each pass is a restart.
import { expect, it } from "vitest";
import { sweep } from "./talk-clock-property-runs";

it("app road: seeds 161 to 200 keep every clock", async () => {
  expect(await sweep("app", 161, 200)).toBe("no run fails");
}, 170_000);
