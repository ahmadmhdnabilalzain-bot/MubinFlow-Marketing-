// With MARKETING_TEST_NOW set, the machine's clock is faked (the date
// alone; timers stay real) at that instant, so that the suite can be
// run at any hour and on any day: no test may depend on the wall clock.
import { vi } from "vitest";

const at = process.env.MARKETING_TEST_NOW;
if (at) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(at));
}

// No test run pays for a model: a client started by a path that was not
// stood in finds nothing at this address. The live tests opt out by
// their own flag.
if (process.env.SOCPROD_LIVE !== "1" && !process.env.LIVE_OUT) {
  process.env.ANTHROPIC_BASE_URL = "http://127.0.0.1:9";
  process.env.NO_PROXY = `${process.env.NO_PROXY ?? ""},127.0.0.1`;
}
