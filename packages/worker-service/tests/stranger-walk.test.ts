// A client with work and no sign-up, no order and no records, who is not
// our own order's: refused, on one row.
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { pilotHost } from "../src/pilot-host";
import { memoryRecords } from "../src/records";
import { createService } from "../src/service";
import { open } from "./kit";

describe("a stranger client with nothing on file", () => {
  it("stays refused, with one row", async () => {
    const p = await open();
    const C = "stranger-shop";
    const w = await p.ports.store.create(C, "task", {
      ...marketingFixture("task" as never) as object, client: C } as never);
    expect(w).toMatchObject({ ok: true });
    const s = createService({ host: pilotHost(p),
      records: memoryRecords() });
    let walks = 0;
    for (let i = 0; i < 6; i += 1) walks += (await s.tick()).walks;
    expect(walks).toBe(0);
    const l = await p.ports.store.list(C, "alarm", () => true);
    expect(l.ok && l.records.length).toBe(1);
  });
});
