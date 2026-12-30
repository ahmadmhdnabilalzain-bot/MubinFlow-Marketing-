// The worker service's host over the production host: the ports, the
// orchestrator that walks one client, and the readers of figures. The
// walk's agent runs, the due actions and the daily and post reads are
// all units of the queue; the service only decides what is due.
import type { FilmCheck } from "@payroll/marketing-worker-service";
import { profileCheck } from "./check";
import {
  marketingBilling, marketingMeter, marketingOrchestrator, marketingPlan,
} from "@payroll/marketing/marketing";
import {
  figuresJobs, spendGates, unjoinedJobs, type JobPorts, type ServiceHost,
  type SocialSeams,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { opened } from "./open-client";
import { ownerSiteGate, type OwnerSiteFile } from "./owner-site";
import { socialBookPorts } from "./social-ports";
import { holdOrders } from "./outside-tools";
<<<<<<< HEAD
import { readBlocked, tellTeam, walkEnded } from "./stopped";
||||||| merged common ancestors
import { readBlocked, walkBlocked } from "./stopped";
=======
import { lockedOut, readBlocked, walkBlocked } from "./stopped";
>>>>>>> origin/claude/w-fourth-join
import { studyJobs } from "./study";
import { planHeld } from "./plan-held";

/** The export's own checks on a finished film, before it becomes a post.
 * The class is a film's (a reel, an ad, a talking piece): the file's
 * measured frames must fit it. */
export function filmCheckOf(h: {
  time: Pick<ProdHost["time"], "day">;
  ports: { files: Pick<ProdHost["ports"]["files"], "read"> };
}): FilmCheck {
  const check = profileCheck(h.time.day);
  return async (client, file, platform, kind) => {
    const f = await h.ports.files.read(client, file);
    if (!f.ok) return `it could not be read: ${f.message}`;
    const r = await check({ client, platform, kind, file, bytes: f.bytes,
      rateClass: "film" });
    return r.ok ? null : r.differences.join("; ");
  };
}

/** The service's host: walks use the host's queued runner. */
export function serviceHost(h: ProdHost, site = h.launch):
  ServiceHost {
  const meter = marketingMeter(h.ports, h.operator.read);
  const gate = spendGates(h.ports.store, h.time.ms).walk;
  const orchestrator = (owner: string, maxRuns: number, parallel: number,
    talksOnly = false) => marketingOrchestrator(h.ports, {
    run: h.capabilities.run, tools: h.queue.tools, meter, maySpend: gate },
  { owner, maxRuns, leaseSeconds: 60, parallel, quietBound: true,
    talksOnly });
  const billing = marketingBilling(h.ports, h.capabilities.billing,
    h.operator.read);
  const plan = marketingPlan(h.ports, billing, h.capabilities.billing);
  return {
    ports: h.ports, run: h.capabilities.run,
    filmCheck: filmCheckOf(h),
    payHeld: async (client) => {
      const r = await plan.payHeld(h.capabilities.billing, client);
      if (!r.ok) throw new Error(r.message);
      return r.paid;
    },
    // a talk waits for no set-up and no price: it is asked again and kept
    wakeTalks: async (client, clientAt) => {
      const w = await orchestrator(`talks-${process.pid}`, 1, 1)
        .wakeTalks(client, clientAt);
      if (!w.ok) throw new Error(w.message);
      const failed = w.woken?.failed ?? [];
      if (failed.length) {
        throw new Error(failed.map((f) => f.why).join("; "));
      }
    },
    walk: async (r) => {
      const first = ownerSiteGate(r.client, site);
<<<<<<< HEAD
      if (!first.ok) return first;
      // planned work waits where it cannot run; the talks never do
      const held = await planHeld(h, r.client, r.period);
      if (held) {
        const o = orchestrator(r.owner, r.maxRuns, r.parallel, true);
        if (held.talksWalk) {
          await o.runClient({ client: r.client, period: r.period });
        }
        await o.talkTurns(r.client);
        return { ok: false, message: held.why };
||||||| merged common ancestors
      if (!first.ok) return first;
      const open = await opened(h, r.client);
      if (!open.ok) return open;
      // no scope stored: a run placed now could only fail
      const stuck = await walkBlocked(h, r.client, r.period);
      if (stuck) {
        // an unpaid client's intake talk does not wait for a plan
        await orchestrator(r.owner, r.maxRuns, r.parallel)
          .talkTurns(r.client);
        return { ok: false, message: stuck };
=======
      if (!first.ok) {
        await lockedOut(h, r.client);
        return first;
      }
      const open = await opened(h, r.client);
      if (!open.ok) return open;
      // no scope stored: a run placed now could only fail
      const stuck = await walkBlocked(h, r.client, r.period);
      if (stuck) {
        // an unpaid client's intake talk does not wait for a plan
        await orchestrator(r.owner, r.maxRuns, r.parallel)
          .talkTurns(r.client);
        return { ok: false, message: stuck };
>>>>>>> origin/claude/w-fourth-join
      }
      const o = orchestrator(r.owner, r.maxRuns, r.parallel);
      const { command } = await import(
        "../../../tools/lib/paid-answers.mjs");
      const w = await command(() =>
        o.runClient({ client: r.client, period: r.period }));
      if (!w.ok) return { ok: false, message: w.message };
      await walkEnded(h, r.client);
      return { ok: true, walk: w.walk };
    },
    unreadable: (client, why) => readBlocked(h, client, why),
    overdue: (client, id, message) =>
      tellTeam(h, id, client, "set-up", message),
    collect: async (client, period) => {
      await orchestrator(`collect-${process.pid}`, 1, 1)
        .takeUp({ client, period });
    },
    busy: async () => (await h.db.query("select distinct client from "
      + "queue_units where kind = 'agent-run' and (state in ('queued', "
      + "'running') or (state = 'held' and "
      + "held_reason like 'payment:%'))"))
      .rows.map((x) => String(x.client)),
    runDue: async () => {
      const all = await h.ports.store.operatorViewClientIds();
      if (!all.ok) return { ok: false, message: all.message };
      const slot = h.time.iso().slice(0, 16);
      // a client with no action due costs no unit, but in the first
      // minute of each hour all are asked, so what is owed to the audit
      // is paid
      const at = h.time.ms();
      const live = slot.slice(14) === "00" ? undefined
        : new Set((await h.db.query("select distinct client from records "
          + "where collection = 'action' and ((state = 'stored' and "
          + "due_ms <= $1) or (state = 'leased' and lease_ms <= $1) "
          + "or state = 'held')", [at])).rows.map((x) => String(x.client)));
      for (const client of all.clients) {
        if (live && !live.has(client)) continue;
        await h.queue.enqueue({ client, kind: "due-action",
          key: `due:${slot}` });
      }
      return { ok: true, ran: live ? live.size : all.clients.length };
    },
  };
}

/** The clock's jobs: a read is a unit of the queue, put once for its
 * day or its mark; the rest keep saying "not connected" until their
 * own units are joined. */
export function serviceJobs(h: ProdHost, social?: SocialSeams):
JobPorts {
  const f = figuresJobs({ store: h.ports.store, read: (c, i) =>
    h.ports.connector.read(c, i), now: async () => h.time.iso() });
  return { ...unjoinedJobs(), ...studyJobs(h),
    socialOrders: holdOrders(h, "social", socialBookPorts(h, social)),
    platforms: f.platforms,
    ...(f.pacing ? { pacing: f.pacing } : {}),
    posts: f.posts,
    readDay: async (client, platform, day) => {
      await h.queue.enqueue({ client, kind: "daily-read",
        key: `read-day:${platform}:${day}`, payload: { platform, day } });
      return { ok: true, note: `queued ${platform} ${day}` };
    },
    readPost: async (client, post, mark = "72h") => {
      await h.queue.enqueue({ client, kind: "post-read",
        key: `read-post:${post}:${mark}`, payload: { post, mark } });
      return { ok: true, note: `queued ${post} ${mark}` };
    } };
}
