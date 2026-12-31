// A stopped due-action pass is made again at the next pass, not only in
// the first minute of an hour: a good one closes its row.
import { marketingFixture } from "@payroll/marketing/marketing";
import { workRound } from "@payroll/marketing-queue";
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { serviceHost } from "../src/service-host";
import { unitRan, unitStopped } from "../src/stopped";
import { CLIENT, freshDb, hand, host } from "./kit";

describe("a due-action row with nothing left due", () => {
  it("closes at a pass in the middle of an hour", async () => {
    const now = hand();
    const h = await host(await freshDb(), { now });
    // a client on file whose actions are all done: nothing is due
    const w = await h.ports.store.create(CLIENT, "action", {
      ...marketingFixture("action"), client: CLIENT, state: "done",
      attempts: 1 } as never);
    expect(w.ok).toBe(true);
    await unitStopped(h)({ client: CLIENT, kind: "due-action",
      payload: null }, "boom");
    const status = async () => (await pgRecords(h.db, h.time.iso)
      .get<{ status: string }>("senior-queue",
        `${CLIENT}/stopped/due-action`))?.status;
    now.add(7 * 60_000);
    expect(await status()).toBe("open");
    const round = () => workRound({ db: h.db, now: h.time.ms, id: "w",
      slots: 4, handlers: h.queue.handlers, settings: h.queue.settings,
      onDone: unitRan(h),
      budgetFallback: h.config.queue.dailyBudgetMicros } as never);
    await serviceHost(h).runDue!();
    await round();
    await new Promise((f) => setTimeout(f, 250));
    expect(await status()).toBe("cleared");
    // closed: the next pass puts no unit for a client with nothing due
    now.add(60_000);
    expect(await serviceHost(h).runDue!()).toMatchObject({ ran: 0 });
    await h.close();
  });
});
