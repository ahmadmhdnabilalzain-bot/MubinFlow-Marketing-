// A paid event makes its period's budget. The event is marked first and
// the mark stays until the budget is written, so a store that fails is
// said aloud and tried again by the runner's next pass.
import { marketingRecordPaidBudget } from "@payroll/marketing/marketing";
import { adsFormStore } from "./ads-form";
import type { ProdHost } from "./build";
import { pgKeyValue } from "./kv";
import type { RunnerStep } from "./runner-steps";

export type BudgetDue = { client: string; order: string;
  event: { id: string; amountFils: number }; at: string };

const marks = (h: ProdHost) =>
  pgKeyValue(h.db, "budget-due", () => h.time.iso());

async function write(h: ProdHost, p: BudgetDue): Promise<void> {
  const r = await marketingRecordPaidBudget(h.ports.store, { ...p,
    adMoneyAed: async (order) => (await adsFormStore(h.db, h.time.iso)
      .read(order))?.adBudget.monthlyAed });
  if (!r.ok) throw new Error(r.why);
  await h.db.query("delete from host_kv where area = 'budget-due' and "
    + "key = $1", [`${p.client}/${p.order}/${p.event.id}`]);
}

/** The budget of one paid event, now; the work does not wait for it. */
export async function budgetPaid(h: ProdHost, p: BudgetDue):
Promise<void> {
  await marks(h).put(`${p.client}/${p.order}/${p.event.id}`,
    JSON.stringify(p));
  await write(h, p).catch((e: unknown) => console.error(`budget not `
    + `written for order ${p.order}, to be tried again: ${String(e)}`));
}

/** Every marked event, tried again; those still failing are thrown. */
export async function budgetPass(h: ProdHost): Promise<string[]> {
  const done: string[] = [], bad: string[] = [];
  for (const key of await marks(h).keys("")) {
    const v = await marks(h).get(key);
    if (v === undefined) continue;
    await write(h, JSON.parse(v) as BudgetDue).then(() => done.push(key),
      (e: unknown) => bad.push(`${key}: ${String(e)}`));
  }
  if (bad.length > 0) {
    throw new Error(`budget not written: ${bad.join("; ")}`);
  }
  return done;
}

export const budgetStep = (h: ProdHost): RunnerStep =>
  ({ id: "budgets", everyMs: 60_000, run: () => budgetPass(h) });
