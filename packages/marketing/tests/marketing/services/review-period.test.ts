import { describe, expect, it } from "vitest";
import {
  marketingBudgetPeriodFor, marketingSetup,
} from "../../../src/marketing";
import { peopleRig } from "./people-kit";

/** A client that has chosen no period yet. */
async function bare() {
  const r = await peopleRig();
  const store = r.host.ports.store as any;
  for (const [c, key] of [["period-budget", "period"],
    ["plan-approval", "id"], ["scope", "period"], ["task", "id"]]) {
    const l = await store.list(r.client, c);
    for (const x of l.records) {
      await store.remove(r.client, c, x.record[key!], x.version);
    }
  }
  return { ...r, store, setup: marketingSetup(r.ports as any) };
}
const budgets = async (r: Awaited<ReturnType<typeof bare>>) =>
  (await r.store.list(r.client, "period-budget")).records
    .map((x: any) => [x.record.period, x.record.budgets.contentCreating]);

describe("a period that starts later", () => {
  it("is found again, and its sums can be changed", async () => {
    const r = await bare();
    const who = { session: r.owner, client: r.client };
    const a: any = await r.setup.saveBudgets({ ...who,
      contentCreating: "900.00", start: "2030-03-01", days: 45 });
    expect(a.ok).toBe(true);
    expect(await marketingBudgetPeriodFor(r.store, r.client,
      "2026-12-07")).toBe("2030-03-01-45d");
    const b: any = await r.setup.saveBudgets({ ...who,
      contentCreating: "950.00" });
    expect(b).toMatchObject({ ok: true });
    expect(await budgets(r)).toEqual([["2030-03-01-45d", "950.00"]]);
  });
});

describe("a period that has already ended", () => {
  it("is refused, so no sum is kept where nothing finds it", async () => {
    const r = await bare();
    const o: any = await r.setup.saveBudgets({ session: r.owner,
      client: r.client, contentCreating: "900.00", start: "2020-01-01",
      days: 30 });
    expect(o).toMatchObject({ ok: false });
    expect(o.message).toMatch(/already ended/);
    expect(await budgets(r)).toEqual([]);
  });
});
