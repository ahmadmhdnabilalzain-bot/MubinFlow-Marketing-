// The logo order's machine for this host (LEDGER 4rp, 4re, 4sy): what
// `RunnerWiring.logo` is. A verified payment opens the order's file,
// pays it through the verified event only (`paymentRecord`; the one
// writer of paid), and runs the jobs table at once, so the concepts
// are made now. The makers are the stand-ins that carry the pause of
// visual making (4tr) and the hold on judging (4ts): no picture, no
// model call, USD 0. The order's records are the host's own.
import {
  logoEvents, logoOrderPorts, markLogoPaid, openLogoOrder, standInMakers,
  runJobs, type JobPorts, type LogoIntake, type NamingAgent, type RealKit,
} from "@payroll/marketing-worker-service";
import { marketingChatKey } from "@payroll/contract";
import { paymentRecord } from "@payroll/marketing-signup";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { OrderMachine } from "./order-machines";
import { keepLogoZip } from "./logo-zip";
import { holdOrders } from "./outside-tools";
import { jobsEnv } from "./runner-steps";
import type { RunnerWiring } from "./runner-steps";

export const LOGO_SERVICE = "logo-identity";

type Said = { value: string };
type Chat = { floor?: Record<string, Said>; sector?: string;
  directionPicked?: string; confirmedAt?: string };

/** The signed intake's answers: the name, sector, feelings and uses
 * the client gave in the logo form, and when they confirmed them. */
async function intakeOf(h: ProdHost, client: string):
Promise<{ intake: LogoIntake; confirmedAt?: string } | undefined> {
  const c = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, LOGO_SERVICE));
  if (!c.ok) return undefined;
  const st = c.record as unknown as Chat;
  const f = st.floor ?? {};
  const intake = { name: f["names"]?.value ?? "",
    feelings: f["feel"]?.value ?? "",
    uses: f["usages"]?.value ?? "",
    // the brief's naming and old-mark lines, when the chat took them
    ...(f["naming"]?.value ? { naming: f["naming"].value } : {}),
    ...(f["oldmark"]?.value ? { oldMark: f["oldmark"].value } : {}),
    ...(st.sector ? { sector: st.sector } : {}),
    ...(st.directionPicked ? { direction: st.directionPicked } : {}) };
  return { intake,
    ...(st.confirmedAt ? { confirmedAt: st.confirmedAt } : {}) };
}

export type LogoWiring = { machine: OrderMachine;
  jobs: Partial<JobPorts> };

/** The logo order's machine and its jobs' ports. `naming` is the real
 * naming agent (logo-naming-agent.ts); without one the step keeps the
 * labelled stand-in. `real` is the real kit maker, given only when
 * visual making is open (4tr): the kit step then builds the full kit
 * (`buildKitFull`: mock-ups, signage, packaging and the rest). */
export function logoWiring(h: ProdHost, w: () => RunnerWiring,
  owner: string, naming?: NamingAgent, real?: RealKit): LogoWiring {
  const records = pgRecords(h.db, h.time.iso);
  const ev = logoEvents(records);
  const makers = standInMakers(records, ev.list, keepLogoZip, naming,
    real);
  const run = async (client: string, at: string) => (await runJobs(
    jobsEnv(h, w(), owner), client, at)).map((x) => x.slot);
  const machine: OrderMachine = { id: "logo",
    owns: async (c, o, service) => service === LOGO_SERVICE
      || (await ev.orders(c)).includes(o),
    async paid(p) {
      const acct = await h.ports.store.get(p.client, "signup-account",
        p.client);
      const business = acct.ok ? (acct.record as { business?: string })
        .business : undefined;
      const rules = await records.get<{ regulated?: boolean }>(
        "client-regulated", p.client);
      const said = await intakeOf(h, p.client);
      await openLogoOrder(records, { client: p.client, order: p.order,
        at: p.at, regulated: rules?.regulated ?? true,
        ...(business ? { business } : {}),
        ...said });
      await markLogoPaid(records, p.client, p.order,
        paymentRecord(p.order, p.event, p.at));
      const ran = await run(p.client, p.at);
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}) };
    } };
  return { machine,
    jobs: { logoOrders: holdOrders(h, "logo",
      logoOrderPorts(ev, makers, h.time.iso)),
      logoClient: { events: ev } } };
}
