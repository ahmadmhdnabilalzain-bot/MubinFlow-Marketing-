// A test run never opens a store in the checkout's jobs/: those are our
// own filed orders.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { openFileHost } from "../src";

const OURS = fileURLToPath(new URL("../../../jobs/never.store",
  import.meta.url));

describe("the checkout's jobs folder", () => {
  it("is refused to a test run, even where inside is allowed", async () => {
    const r = await openFileHost(OURS, { allowInsideRepository: true });
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.message).toContain("a test run never opens");
    expect(existsSync(OURS)).toBe(false);
  });
});
