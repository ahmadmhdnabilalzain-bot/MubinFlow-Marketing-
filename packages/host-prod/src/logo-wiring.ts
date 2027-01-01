// The logo order's machine for this host (LEDGER 4rp, 4re, 4sy): what
// `RunnerWiring.logo` is. A verified payment opens the order's file,
// pays it through the verified event only (`paymentRecord`; the one
// writer of paid), and runs the jobs table at once, so the concepts
// are made now. Only real makers may serve an order: while a port they
// need is missing the order is held with the reason (logo-held.ts); once
// nothing is, the real makers (logo-host.ts) serve it. The order's
// records are the host's own.
import {
  clearMatter, fileMatter, logoEvents, logoOrderPorts, markLogoPaid,
  openLogoOrder,
  runJobs, type JobPorts, type LogoIntake, type LogoMakers,
  type WebsiteOrderPorts,
} from "@payroll/marketing-worker-service";
import { marketingChatKey } from "@payroll/contract";
import { paymentRecord } from "@payroll/marketing-signup";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { OrderMachine } from "./order-machines";
import { heldMakers, logoMissing } from "./logo-held";
import { hostLogoMakers } from "./logo-host";
import { holdOrders, noteHeld } from "./outside-tools";
import { jobsEnv } from "./runner-steps";
import { carried } from "./order-words";
import type { RunnerWiring } from "./runner-steps";
import { profiled, profileRecords } from "./client-profile";

export const LOGO_SERVICE = "logo-identity";

type Said = { value: string };
type Chat = { floor?: Record<string, Said>; sector?: string;
  confirmedAt?: string; order?: string };

/** The signed intake's answers: the name, sector, feelings and uses
 * the client gave in the logo form, and when they confirmed them. */
async function intakeOf(h: ProdHost, client: string):
Promise<{ intake: LogoIntake; confirmedAt?: string } | undefined> {
  const c = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, LOGO_SERVICE));
  if (!c.ok) return undefined;
  const st = c.record as unknown as Chat;
  const f = st.floor ?? {};
  // with the client's one profile in, and what they removed out (4zq)
  const { clientFacts, approvedBefore: _a, factsLeftOut: _l,
    mustNotSay, ...intake } = await profiled<LogoIntake
  & { mustNotSay?: string[]; clientExamples?: string }>(
    profileRecords(h), h.ports.store, client, {
      name: f["names"]?.value ?? "", feelings: f["feel"]?.value ?? "",
      uses: f["usages"]?.value ?? "",
      ...(st.sector ? { sector: st.sector } : {}) },
  st.order, "design");
  const facts = [...(clientFacts ?? []).map((x) => `${x.about}: ${x.say}`),
    ...(mustNotSay ?? []).map((x) => `never: ${x}`)];
  return { intake: { ...intake, ...(facts.length ? { facts } : {}) },
    ...(st.confirmedAt ? { confirmedAt: st.confirmedAt } : {}) };
}

export type LogoWiring = { machine: OrderMachine;
  jobs: Partial<JobPorts> };

/** Lists no order while something is missing, so nothing runs and the
 * client is told nothing; the team is told once a day. */
function gated(h: ProdHost, port: WebsiteOrderPorts,
  missing: () => Promise<string[]>): WebsiteOrderPorts {
  const open = holdOrders(h, "logo", port);
  const env = { records: pgRecords(h.db, h.time.iso) } as never;
  return { ...port, orders: async (c) => {
    const why = await missing(), key = `${c}/maker/logo`;
    if (!why.length) {
      await clearMatter(env, key);
      return open.orders(c);
    }
    const list = await port.orders(c);
    await noteHeld(h, c, "logo", list.length > 0);
    if (list.length) {
      await fileMatter(env, key, { seat: "operations-manager",
        client: c, kind: "maker-paused",
        at: h.time.iso(), reasons: [`logo: ${why.join("; ")}`] });
    }
    const id = `logo-held:${h.time.iso().slice(0, 10)}`;
    if (list.length && !await h.alerts.book.get(id)) {
      await h.alerts.book.put({ id, rule: "tool-missing", client: null,
        agent: "operations-manager",
        severity: "critical", subject: "logo makers",
        raisedAt: h.time.iso(), sends: {},
        message: `Logo orders are held: ${why.join("; ")}.` });
    }
    return [];
  } };
}

/** The real makers, asked at each step whether they may serve. */
function whenReady(missing: () => Promise<string[]>,
  build: () => Promise<LogoMakers>): LogoMakers {
  const held = heldMakers(async () => (await missing()).join("; "));
  let made: Promise<LogoMakers> | undefined;
  const to = async () => (await missing()).length ? held
    : made ??= build();
  type Call = (...a: unknown[]) => unknown;
  const via = <K extends keyof LogoMakers>(k: K) => (async (
    ...a: unknown[]) => ((await to())[k] as Call)(...a)) as LogoMakers[K];
  return { brief: via("brief"), routes: via("routes"), adjust: via("adjust"),
    revise: via("revise"), fix: via("fix"), kit: via("kit"),
    gates: via("gates"), approve: via("approve"),
    deliver: via("deliver"), maySpend: via("maySpend"),
    release: async (c, o, said) => (await to()).release?.(c, o, said) };
}

/** The logo order's machine and its jobs' ports. `given` stands in for
 * the host's own real makers (tests). */
export function logoWiring(h: ProdHost, w: () => RunnerWiring,
  owner: string, given?: LogoMakers): LogoWiring {
  const records = pgRecords(h.db, h.time.iso);
  const ev = logoEvents(records);
  const missing = async () => given ? [] : logoMissing(w().env ?? {});
  const makers = carried(h, given ?? whenReady(missing, () =>
    hostLogoMakers(h, records, w().env!["MF_JOBS_ROOT"]!)),
  "logo-identity");
  const port = logoOrderPorts(ev, makers, h.time.iso);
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
      const why = await missing();
      return { ok: true, ...(ran[0] ? { first: ran[0] } : {}),
        ...(why.length ? { message: `logo: paid; held: ${
          why.join("; ")}` } : {}) };
    } };
  return { machine,
    jobs: { logoOrders: gated(h, port, missing),
      logoClient: { events: ev } } };
}
