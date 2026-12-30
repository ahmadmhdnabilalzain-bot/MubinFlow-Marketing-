// Words are never the answer on a set-up row: it still waits, and still
// reaches the team, while the set-up is missing.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm, marketingMemoryStore }
  from "@payroll/marketing/marketing";
import { marketingRowWaits } from "@payroll/engine/marketing";
import { setupRow } from "../../worker-service/src/setup-row";

const AT = "2026-12-07T09:00:00.000Z";
const LATER = "2026-12-14T09:00:00.000Z";

describe("a set-up row answered in words", () => {
  it("still waits, and still goes to the team", async () => {
    const store = marketingMemoryStore();
    const view = { setupMissing: true, setupLost: false,
      orders: [{ paid: true }] } as never;
    await setupRow(store, "c1", view, AT);
    expect(await marketingAnswerAlarm(store, "c1", "talk-held", "setup c1",
      AT, "account-manager", { kind: "action", words: "I will set it up." }))
      .toMatchObject({ ok: true });
    const got = await store.get("c1", "alarm", "talk-held/setup c1");
    expect(got.ok && marketingRowWaits(got.record)).toBe(true);
    const told: string[] = [];
    await setupRow(store, "c1", view, LATER, async (_c, id) => {
      told.push(id);
    });
    expect(told).toHaveLength(1);
  });
});
