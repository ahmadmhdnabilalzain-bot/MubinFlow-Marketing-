import { describe, expect, it } from "vitest";
import { DEFAULT_KINDS, kindTable, parseConfig } from "../src";
import { config, FULL } from "./kit";

// W-CAPACITY: the settings that scale (docs/plan/capacity.md).
describe("the queue's capacity settings", () => {
  it("runs 16 units a process and lends up to 12 to one client", () => {
    const c = config();
    expect(c.queue.slots).toBe(16);
    const { settings } = kindTable(c);
    expect(settings.lendClient).toBe(12);
  });

  it("lends three quarters of whatever the slots are", () => {
    const c = config({ queue: { slots: 8 } });
    expect(kindTable(c).settings.lendClient).toBe(6);
  });

  it("lets pictures, takes and joins of one order go side by side", () => {
    const row = DEFAULT_KINDS.find((k) => k.kind === "finish-act")!;
    expect(row.perClient).toBe(6);
    const run = DEFAULT_KINDS.find((k) => k.kind === "agent-run")!;
    expect(run.perClient).toBe(6);
  });

  it("lending off leaves the caps hard", () => {
    const c = config({ queue: { lendClient: 0 } });
    expect(kindTable(c).settings.lendClient).toBeUndefined();
  });

  it("refuses a lent cap that would starve a new client", () => {
    const r = parseConfig({ ...FULL, queue: { slots: 8,
      lendClient: 8 } });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("three quarters");
  });
});
