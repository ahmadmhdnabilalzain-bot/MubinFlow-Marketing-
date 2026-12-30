// Closing old rows fails after a step ran: it is logged at error level,
// and the step stays done, so it is never run (and paid for) again.
import { expect, it, vi } from "vitest";
import { JOBS } from "../src/jobs-table";
import { orderJobs } from "../src/website-order";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";

it("a failed row close is loud and repeats no work", async () => {
  let ran = 0;
  const yes = async () => ({ ok: true });
  const e = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: "t", ports: { websiteOrders: {
      orders: async () => ["o1"], maySpend: yes,
      state: async () => ({ step: "website-copy-final" }),
      run: async () => { ran++; return { ok: true }; } } },
    host: { run: {}, ports: { notify: { put: yes }, store: {
      get: async () => ({ ok: false }),
      list: async () => ({ ok: false, message: "store down" }),
      acquireRunLease: yes, renewRunLease: yes,
      releaseRunLease: yes } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const said = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  try {
    for (const day of ["07", "08", "09"]) {
      await orderJobs(e, row, "c", `2026-12-${day}T04:00:00.000Z`,
        "Asia/Dubai");
    }
    const lines = said.mock.calls.map((c) => String(c[0]))
      .filter((l) => l.includes('"close-answered"'));
    expect(lines[0]).toContain('"level":"error"');
    expect(lines[0]).toContain("store down");
  } finally { said.mockRestore(); }
  expect(ran).toBe(1);
});
