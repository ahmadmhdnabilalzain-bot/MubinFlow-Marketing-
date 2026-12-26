// No order of our own site is recorded, so nothing goes live. The tests
// of the live doors put a made-up one in by hand; own-site.test.ts takes
// it out again to prove the real record.
import { vi } from "vitest";

vi.mock("../src/own-site-order", async () => ({
  OWN_SITE_ORDER: (await import("./made-own-site")).MADE_OWN_SITE }));
