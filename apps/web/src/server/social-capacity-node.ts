// The capacity check of the social order (LEDGER 4wm, 4wn): before
// payment, can the queue make this client's month within 24 hours? The
// answer is W-CAPACITY's model (tools/lib/capacity.mjs `earliestReady`:
// the open months replayed from their payment against the vendor
// limits), asked with the client's own split. When it says no, the
// earliest first day is 5 working days after the month is ready. Loaded as
// Node loads it (never bundled), by social-view-node.ts.
import {
  earliestFirstDay, floorOf, openMonths, type Capacity, type Mix,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
// @ts-expect-error a plain module of the tools, not typed
import { earliestReady } from "../../../../tools/lib/capacity.mjs";
// @ts-expect-error a plain module of the tools, not typed
import { defaultInputs } from "../../../../tools/lib/capacity-inputs.mjs";

const H = 3_600_000;

/** The check over the records' open months, for one asking order. */
export async function capacityCheck(r: ServiceRecords, asking: string):
  Promise<(mix: Mix, now: string) => Capacity> {
  const months = await openMonths(r, asking);
  return (mix, now) => {
    const inputs = defaultInputs();
    // each month is replayed with its own mix, the new one with the
    // client's split (the model reads `inputs.mix[pkg]`)
    inputs.mix = { ...inputs.mix, mine: mix, ...Object.fromEntries(
      months.map((m) => [m.id, m.mix])) };
    const open = months.map((m) => ({ id: m.id, client: m.client,
      kind: "social", pkg: m.id, paidAtMs: m.paidAtMs }));
    const nowMs = Date.parse(now);
    const x = earliestReady({ nowMs, pkg: "mine", open, inputs });
    const readyAt = new Date(x.readyMs).toISOString();
    if (x.within24h) return { ok: true, readyAt };
    const firstDay = earliestFirstDay(floorOf(now, readyAt));
    return { ok: false, readyAt, firstDay, why: `the queue holds `
      + `${months.length} other months; the model puts this month ready `
      + `after ${Math.ceil((x.readyMs - nowMs) / H)} hours, so the first `
      + `day is ${firstDay}, 5 working days after it is ready` };
  };
}
