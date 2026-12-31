// What the runner ticks (LEDGER 4qp, 4rg, 4rm, 4qu): the scheduler
// (reminders every 24 hours, the 30-day close, the 7-day issue mail, live
// checks, the hand-over of client messages with a push beside each), the
// worker-service jobs table (website orders now, the rest as they are
// joined: no special case), and the flow watcher with the held pushes.
// Anything else that wants the clock is a step handed in by its owner.
import type { MarketingAgentId } from "@payroll/contract";
import { ownerSiteGate } from "./owner-site";
import { lockedOut } from "./stopped";
import { paidUnread } from "./unread-rows";
import { socialActRecords } from "./social-ports";
import {
  readBuildOf, runScheduler, type OrderWatch,
} from "@payroll/marketing-site-deploy";
import {
  runNotifyWatch, offPort, pgNotifyStore, pushChannel, tellerOf,
  vapidOf, webPushPort, type NotifyDeps, type PushPort,
} from "@payroll/marketing-notify";
import {
  exportMonthly, runJobs, serviceSettings, type JobPorts,
  type SchedulePorts,
  type SocialOrderPorts,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { eachFreeClient } from "./order-file-lock";
import type { OrderMachine, SearchWiring } from "./order-machines";
import {
  applyPayments, deliverDue, loadTools, websiteOrders, type Deliver,
  type OrderDeps,
} from "./runner-orders";
import { pgRecords } from "./kv";
import { teamDecideStep, type TeamSeat } from "./team-decide-step";
import { tellRowsAtPerson, tellTeam } from "./team-notice";
import { hostBackupStore } from "./sealed-backups";
import { watchService } from "./service-watch";
import { allOrderWatch } from "./order-watch";
import { outboxChannel, queueTeamAlert } from "./runner-outbox";
import { commerceSweep } from "./commerce-shop";
import { tidyForms } from "./form-tidy";
import { jobPorts } from "./job-ports";
import { serviceHost } from "./service-host";
import { drainOutbox, reportMail } from "./runner-mail";
import type { MailTransport } from "./mail-transport";
import { paymentsStep } from "./runner-payments";
import { renewalStep } from "./runner-renewal";
import { gateTalksStep } from "./gate-talks-step";
import { talksWakeStep } from "./talks-wake-step";
import { jobRowsStep } from "./job-rows-step";
import { replyWaitStep } from "./reply-wait-step";
import { supportPromiseStep } from "./support-promise-step";
import { siteBarStep, type BarPorts } from "./site-bar-step";
import { chatTalkStep, type ChatSeats } from "./chat-talk-clock";
import { sweepPaid } from "../../../tools/lib/paid-sweep.mjs";

const MIN = 60_000;

export { loadTools };
export type RunnerStep = { id: string; everyMs: number;
  /** Who is told when the step keeps failing. */
  agent: MarketingAgentId;
  run(): Promise<unknown> };

/** What the host that starts the runner adds: it is data, not code. */
export type RunnerWiring = {
  /** Where the built sites are, to compare a live site with. */
  builds?: string;
  /** The orders that wait on the client (4rg, 4rm). */
  orders?: OrderWatch;
  /** Watches of the other machines' orders (LEDGER 4sy). */
  watches?: OrderWatch[];
  /** The senior seats that decide the team's waiting matters. */
  teamSeat?: TeamSeat;
  /** Parts of the jobs table the host has joined (website orders). */
  jobs?: Partial<JobPorts>;
  /** Steps that other work registers (a seat's replies, ...). */
  steps?: RunnerStep[];
  /** The order files and the flow behind the website order. */
  order?: OrderDeps;
  /** The social order's doors (SocialOrderPorts). */
  social?: SocialOrderPorts;
  /** The search order's doors and rules. */
  search?: SearchWiring;
  /** The scheduling and campaigns order's ports (schedule-doors.ts). */
  schedule?: SchedulePorts;
  /** The logo order's machine: its hook (joined when it lands). */
  logo?: OrderMachine;
  /** The scheduling and campaigns order's machine: its hook, the
   * same as the logo's (joined when it lands). */
  campaigns?: OrderMachine;
  /** site_check and the cold review of a client's build (WL-13). */
  bar?: BarPorts;
  /** Delivers a built site as a zip (the app's `deliverSiteZip`). */
  deliver?: Deliver;
  /** The app's base path, for the links in a push. */
  base?: string;
  /** What a held chat talk is asked with (tests script it). */
  chat?: ChatSeats;
  /** Replaces the keys' source (tests). */
  env?: Record<string, string | undefined>;
  /** Replaces the push sender (tests); else web push when keyed. */
  port?: PushPort;
  /** Where the client's e-mail goes from the outbox; none (the owner
   * has not chosen a provider) keeps it queued and the report says so. */
  mail?: { transport: MailTransport | null; why: string };
};

/** The notification deps of this host: keys from the environment (push
 * is off without them), the host's database, the host's clock. */
export function notifyDepsOf(h: ProdHost, w: RunnerWiring): NotifyDeps {
  const v = vapidOf(w.env ?? process.env);
  return { store: pgNotifyStore(h.db, h.time.iso),
    port: w.port ?? (v ? webPushPort(v) : offPort),
    now: () => new Date(h.time.ms()),
    ...(w.base !== undefined ? { base: w.base } : {}) };
}

const clientsOf = (h: ProdHost) => async () => {
  const r = await h.ports.store.operatorViewClientIds();
  return r.ok ? r.clients : [];
};

const orderWatchOf = (h: ProdHost, w: RunnerWiring) => {
  const o = allOrderWatch(h, w);
  return o ? { orders: o } : {};
};

function schedulerStep(h: ProdHost, w: RunnerWiring,
  nd: NotifyDeps): RunnerStep {
  const channel = pushChannel(outboxChannel(h.db, h.time.ms),
    tellerOf(nd));
  const builds = w.builds ?? process.env.MARKETING_BUILDS_DIR ?? "";
  return { id: "scheduler", agent: "account-manager",
    everyMs: 10 * MIN, run: () => runScheduler({
    env: { store: h.ports.store, now: h.time.iso },
    records: pgRecords(h.db, h.time.iso), channel,
    emailOf: async (client) => {
      const a = await h.ports.store.get(client, "signup-account", client);
      return a.ok ? a.record.email : null;
    },
    clients: clientsOf(h),
    liveInput: async (_c, job, domain) => {
      if (builds === "") return null;
      try {
        const pages = readBuildOf({ root: builds, name: job.toLowerCase() });
        return pages.length === 0 ? null : { jobNumber: job, domain,
          version: 1, pages };
      } catch { return null; }
    },
    http: async (r) => {
      const res = await fetch(r.url, { redirect: "manual" });
      return { status: res.status, headers: {},
        body: new Uint8Array(await res.arrayBuffer()) };
    },
    ...orderWatchOf(h, w),
  }) };
}

/** A stopped step's record by mail to the operations address; with no
 * address set it stays in the records and the log alone. */
export function operationsMail(h: ProdHost,
  env: Record<string, string | undefined> = process.env):
Pick<JobPorts, "tellOperations"> {
  return { tellOperations: async (a) => {
    const to = env["MARKETING_OPERATIONS_EMAIL"];
    if (to) await queueTeamAlert(h.db, { ...a, to }, h.time.iso());
  } };
}

/** How much the client has said and done on their jobs: a stopped paid
 * step is tried again when this has moved. */
export const clientAnswers = (h: ProdHost):
Pick<JobPorts, "clientAnswered"> => ({
  clientAnswered: async (client) => {
    const r = await h.ports.store.list(client, "job-history",
      (e) => e.by.kind === "client");
    const acts = await socialActRecords(h).list("social-acts",
      `${client}/`);
    const wrote = await h.ports.store.list(client, "support-entry",
      (e) => e.signedIn);
    return `${r.ok ? r.records.length : ""}+${acts.length}+${
      wrote.ok ? wrote.records.length : ""}`;
  } });

export function jobsEnv(h: ProdHost, w: RunnerWiring, owner: string) {
  return { host: serviceHost(h), records: pgRecords(h.db, h.time.iso),
    ports: jobPorts(h, w), settings: serviceSettings(), owner,
    locked: (client: string) => lockedPaid(h, client) };
}

/** The launch lock (4cg) over the clock's jobs: a paid client's order
 * reaches no machine while it stands, and it is said. A list that
 * cannot be read counts as paid. */
async function lockedPaid(h: ProdHost, client: string) {
  if (ownerSiteGate(client, h.launch).ok) return false;
  const paid = await h.ports.store.list(client, "signup-payment",
    (x) => x.kind === "paid");
  if (paid.ok && paid.records.length === 0) return false;
  await lockedOut(h, client);
  return true;
}

/** One client's jobs. A job that threw is kept by the table for the
 * next pass; the step still counts as failed and says which. */
async function ranOrThrow(env: ReturnType<typeof jobsEnv>, client: string,
  at: string) {
  const ran = await runJobs(env, client, at);
  const bad = ran.filter((x) => x.slot === "error");
  if (bad.length > 0) {
    throw new Error(bad.map((x) => `${x.job}: ${x.why}`).join("; "));
  }
  return ran;
}

function jobsStep(h: ProdHost, w: RunnerWiring, owner: string):
RunnerStep {
  return { id: "jobs", agent: "operations-manager",
    everyMs: 5 * MIN, run: async () => {
    const env = jobsEnv(h, w, owner), out: unknown[] = [];
    await eachFreeClient(h.db, await clientsOf(h)(), async (c) => {
      out.push(...await ranOrThrow(env, c, h.time.iso()));
    });
    return out;
  } };
}

/** Once a month, the traits held by three clients of a sector and
 * channel are written as agency candidates for the lead to review
 * (LEDGER 4wl); nothing enters a pack from here. The step is cheap and
 * writes once a month. */
function lessonsExportStep(h: ProdHost): RunnerStep {
  return { id: "lessons-export", agent: "operations-manager",
    everyMs: 6 * 60 * MIN, run: async () => {
    const got = await exportMonthly(pgRecords(h.db, h.time.iso),
      await clientsOf(h)(), h.time.iso());
    return got === null ? [] : [{ candidates: got }];
  } };
}

/** A verified payment moves its order at once: the payment is put on the
 * order and that client's jobs are taken up in the same tick. */
function paidStep(h: ProdHost, w: RunnerWiring, owner: string):
RunnerStep {
  return { id: "paid", agent: "operations-manager",
    everyMs: MIN, run: async () => {
    if (!w.order) return [];
    const env = jobsEnv(h, w, owner), out: unknown[] = [];
    await eachFreeClient(h.db, await applyPayments(h, w.order.files),
      async (c) => {
        out.push(...await ranOrThrow(env, c, h.time.iso()));
      });
    return out;
  } };
}

/** Work held for a missing tool is asked for every minute, so it is
 * taken up within a minute of the tool's return. */
function toolWaitStep(h: ProdHost, w: RunnerWiring, owner: string):
RunnerStep {
  return { id: "tool-wait", agent: "operations-manager",
    everyMs: MIN, run: async () => {
    const env = jobsEnv(h, w, owner), out: unknown[] = [];
    await eachFreeClient(h.db, await clientsOf(h)(), async (c) => {
      const held = await env.records.list<{ waits: boolean }>("tool-wait",
        `${c}/`);
      const jobs = await env.records.list<{ lastError?: string }>(
        "job-state", `${c}/`);
      if (!held.some((x) => x.value.waits) && !jobs.some((j) => j.value
        .lastError
        ?.startsWith("not connected: missing-tool"))) return;
      out.push(...await ranOrThrow(env, c, h.time.iso()));
    });
    return out;
  } };
}

function deliveryStep(h: ProdHost, w: RunnerWiring): RunnerStep {
  return { id: "delivery", agent: "web-developer",
    everyMs: 5 * MIN, run: async () => {
    if (!w.order || !w.deliver) return [];
    return deliverDue(h, { ...w.order, deliver: w.deliver,
      builds: w.builds ?? process.env.MARKETING_BUILDS_DIR ?? "" });
  } };
}

/** The mail sender: drains the outbox into the transport; with none
 * it sends nothing, keeps the rows and says so in the report. */
function mailStep(h: ProdHost, w: RunnerWiring): RunnerStep {
  return { id: "mail-outbox", agent: "account-manager",
    everyMs: MIN, run: async () => {
    const m = w.mail ?? { transport: null, why: "wiring not read" };
    await reportMail(h, m.transport, m.why);
    if (!m.transport) return { sent: 0, note: "mail not sent: no "
      + "provider configured" };
    const out = await drainOutbox(h, m.transport);
    await tidyForms(h, process.env["MARKETING_OPERATIONS_EMAIL"]);
    await reportMail(h, m.transport, m.why);
    return out;
  } };
}

/** Every step of the runner for this host. */
export function runnerSteps(h: ProdHost, w: RunnerWiring = {},
  owner = "runner"): RunnerStep[] {
  const nd = notifyDepsOf(h, w);
  // the order rules run after the order jobs, so an order's own reminder
  // is already kept when the daily one is judged: one wait, one a day
  return [paidStep(h, w, owner), jobsStep(h, w, owner),
    schedulerStep(h, w, nd), toolWaitStep(h, w, owner),
    ...(w.teamSeat ? [teamDecideStep(h, () => jobsEnv(h, w, owner),
      w.teamSeat)] : []),
    lessonsExportStep(h), siteBarStep(h, w),
    deliveryStep(h, w),
    mailStep(h, w),
    { id: "commerce-release", agent: "web-developer",
    everyMs: MIN, run: () => commerceSweep(h) },
    renewalStep(h), paymentsStep(h), gateTalksStep(h), talksWakeStep(h),
    jobRowsStep(h, process.env, w.order), supportPromiseStep(h),
    replyWaitStep(h),
    chatTalkStep(h, w.env ?? process.env, w.chat, clientsOf(h)),
    // kept copies past their 30 days are deleted; apart from the
    // notices, so that neither's fault silences the other
    { id: "backup-sweep", agent: "operations-manager",
    everyMs: 60 * MIN, run: async () =>
      hostBackupStore(h, process.env,
        h.config.database.secretsKeyEnv)?.sweep() },
    // what was bought and never came back is looked at when due (reads
    // only) and collected; it never buys (tools/lib/paid-sweep.mjs)
    { id: "paid-sweep", agent: "operations-manager",
    everyMs: MIN, run: () =>
      sweepPaid({ now: h.time.ms, told: paidUnread(h) }) },
    { id: "service-watch", agent: "operations-manager",
    everyMs: 5 * MIN, run: () =>
      watchService(pgRecords(h.db, h.time.iso), h.time.iso()) },
    { id: "notify-watch", agent: "account-manager",
    everyMs: 5 * MIN, run: async () => {
      // the team hears of each new job matter on its queue, once
      await tellTeam(pgRecords(h.db, h.time.iso), h.ports.notify,
        h.time.iso());
      // and of each row both managers were silent on
      await tellRowsAtPerson(pgRecords(h.db, h.time.iso), h.ports.notify,
        h.ports.store, clientsOf(h), h.time.iso());
      return runNotifyWatch({ ...nd, ops: h.ports.store,
        clients: clientsOf(h) });
    } },
    ...(w.steps ?? [])];
}
