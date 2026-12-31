// With MARKETING_TEST_NOW set, the machine's clock is faked (the date
// alone; timers stay real) at that instant, so that the suite can be
// run at any hour and on any day: no test may depend on the wall clock.
import { vi } from "vitest";
import "../../../tools/lib/points-stand-in.mjs";

const at = process.env.MARKETING_TEST_NOW;
if (at) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(at));
}
