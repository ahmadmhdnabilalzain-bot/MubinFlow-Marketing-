// What starts an order's machine for each service (LEDGER 5di, 4rk):
// when the client has signed the intake of a service's own chat, the
// service's hook starts its order machine, once, and the job's history
// says so. The website's machine is the job of the clock over the order
// file (website-order.ts); the search machine is `search-order.ts`; the
// social order's machine takes its order from the host's orders. The
// logo order and the campaigns order are named hooks that say plainly
// they are not built yet: no screen pretends a machine runs.
import {
  marketingLogEvent, type MarketingPorts,
} from "@payroll/marketing/marketing";

type Ports = Pick<MarketingPorts, "store" | "clock">;
export type HookIn = { ports: Ports; client: string; order: string;
  job: string; site: string; at: string };
export type Started = { service: string; machine: string; ok: boolean;
  code?: string; message?: string };
type Hook = (i: HookIn) => Promise<Omit<Started, "service">>;

const ok = (machine: string) => ({ machine, ok: true });
const pending = (machine: string, who: string) => ({ machine, ok: false,
  code: "hook-pending", message: `${machine} is not built yet: ${who}` });

/** The search order itself is filed by `startSearchFromChat`
 * (search-start.ts); the hand-over runs this hook only once it is. */
export const startSearchOrder: Hook = async () => ok("search-order");

/** The social order's machine takes its orders from the host: the
 * confirmed order is the signal; nothing more is made here. */
export const startSocialOrder: Hook = async () => ok("social-order");
/** Logo and identity: the order machine is a unit of its own. */
export const startLogoOrder: Hook = async () =>
  pending("logo-order", "unit U6");
/** Paid ads management: a named hook for the unit that builds it. */
export const startCampaignsOrder: Hook = async () =>
  pending("campaigns-order", "unit W-J2");

/** The hook of each service, by the id the order carries. */
export const SERVICE_HOOKS: Record<string, Hook> = {
  "website": async () => ok("website-order"),
  "search-optimisation": startSearchOrder,
  "organic-social": startSocialOrder,
  "logo-identity": startLogoOrder,
  "paid-social": startCampaignsOrder,
};

const STEP = "order-machine";

/** Starts the machine of a service's order once: the job's history
 * keeps a line for it, and a second call finds it and does nothing. */
export async function startServiceOrder(i: HookIn & { service: string }):
Promise<Started> {
  const hook = SERVICE_HOOKS[i.service];
  if (!hook) return { service: i.service, machine: "none", ok: false,
    code: "no-hook", message: `no hook for ${i.service}` };
  const had = await i.ports.store.list(i.client, "job-history", (e) =>
    e.jobNumber === i.job && e.step === STEP);
  if (had.ok && had.records.length > 0) return { service: i.service,
    machine: "already", ok: true };
  const r = await hook(i);
  await marketingLogEvent({ store: i.ports.store, now: () => i.at },
    { client: i.client, job: i.job, by: { kind: "system",
      id: "service-hook" }, kind: "step-started", step: STEP,
    ref: r.machine, what: r.ok ? `${r.machine} started from the signed `
      + "intake" : `${r.machine}: ${r.message ?? r.code}` });
  return { service: i.service, ...r };
}
