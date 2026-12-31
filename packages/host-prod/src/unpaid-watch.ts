// The orders that wait at payment, read from the stored orders: no
// service's own record exists before the money does. The checkout's own
// answer says whose the wait is (5dp): the client's to pay or to answer,
// else ours (no price, payments off), and then nothing is asked.
import { marketingClientLine } from "@payroll/contract";
import { keptOrderWatch, type KeptOrder, type OrderWatch }
  from "@payroll/marketing-site-deploy";
import type { ProdHost } from "./build";
import type { RunnerWiring } from "./runner-steps";
import { paymentsOn } from "../../../apps/web/src/server/flags";
import { signupOf } from "./signup";

/** The refusals only the client can clear. */
const ANSWERS = new Set(["list-not-complete", "form-not-filled"]);

/** The services that make what another order waits for (4lu). */
const MAKES = new Set(["logo-identity", "website"]);

const line = (id: string) => {
  const { en, ar } = marketingClientLine(id);
  return { en, ar };
};

export function unpaidWatch(h: ProdHost, w: RunnerWiring): OrderWatch {
  let world: ReturnType<typeof signupOf> | undefined;
  return keptOrderWatch({
    async list(client) {
      // no payment is taken at all: nothing to ask of anyone
      if (!paymentsOn(w.env ?? process.env)) return [];
      world ??= signupOf(h, { listen: false });
      const l = await h.ports.store.list(client, "signup-order", (o) =>
        o.state !== "paid" && !o.replacedBy && !o.held);
      const out: KeptOrder[] = [];
      // a wait for a logo or a site is theirs only while they have not
      // ordered one: else it is ours, or that order's own reminder
      const all = await h.ports.store.list(client, "signup-order");
      const made = (id: string) => !all.ok || all.records.some((x) =>
        x.record.id !== id && !x.record.replacedBy
        && MAKES.has(String(x.record.service)));
      for (const { record: o } of l.ok ? l.records : []) {
        const r = await (await world).flow.payState(client, o.id);
        const answers = !r.ok && (ANSWERS.has(r.code)
          || r.code === "order-waits" && !made(o.id));
        out.push({ order: o.id, paid: false, since: o.createdAt,
          waiting: r.ok || answers, ...(r.ok || answers ? { owes: line(
            answers ? "order.step.intake" : "logo-watch.payment") } : {}) });
      }
      return out;
    },
    // silence before payment closes nothing (4rg)
    async close() {},
  });
}
