// The account's own best hours for the month's calendar (LEDGER 4wm).
// A daily job reads Zernio's best times for each linked platform of a
// social order and keeps the two best Gulf hours of each platform that
// has 20 posts or more (`social-insights`); the order's calendar reads
// them. With fewer, the starting hours stay, labelled as such.
import {
  bestHours, type BestSlot,
} from "@payroll/marketing-connect-zernio";
import { localOf } from "./clock-time";
import type { JobEnv, JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import type { ServiceRecords } from "./records";
import type { Best } from "./social-calendar";
import type { SchedulePorts } from "./schedule-core";

export const INSIGHTS = "social-insights";
type Row = { syncedOn: string; hours: Best;
  faults: Record<string, string>;
  /** Platforms read on `syncedOn` (a failed read counts: one a day). */
  read?: string[] };

/** What the sync needs: the orders, where each posts, Zernio's slots. */
export interface InsightsPorts {
  orders(client: string): Promise<string[]>;
  /** The client's Zernio profile and the platforms linked on it. */
  account(client: string, order: string):
  Promise<{ profileId: string; platforms: string[] } | undefined>;
  bestTime(profileId: string, platform: string): Promise<BestSlot[]>;
}

/** The best hours the client's account results give, or none. The
 * hours belong to the client's account, not to one order. */
export async function bestHoursOf(r: ServiceRecords, client: string,
  _order?: string): Promise<Best | undefined> {
  const row = await r.get<Row>(INSIGHTS, client);
  return row && Object.keys(row.hours).length ? row.hours : undefined;
}

/** Reads one order's hours once a day; a platform that fails keeps
 * the hours it had and the fault is recorded. */
async function one(r: ServiceRecords, p: InsightsPorts, client: string,
  order: string, at: string, zone: string): Promise<JobRan | null> {
  const key = client;
  const day = localOf(at, zone).date;
  const was = await r.get<Row>(INSIGHTS, key);
  const acct = await p.account(client, order);
  if (!acct) return null;
  // a platform is read once a day for the client; an order on another
  // platform than the first order's still gets its own read
  const today = was?.syncedOn === day;
  const done = today ? was.read ?? Object.keys(was.hours) : [];
  const todo = acct.platforms.filter((x) => !done.includes(x));
  if (today && todo.length === 0) return null;
  const hours: Best = { ...was?.hours };
  const faults: Record<string, string> = today ? { ...was.faults } : {};
  for (const platform of todo) {
    try {
      const h = bestHours(await p.bestTime(acct.profileId, platform));
      if (h.length) hours[platform] = h; else delete hours[platform];
    } catch (x) {
      faults[platform] = String((x as Error).message).slice(0, 120);
    }
  }
  await r.put(INSIGHTS, key, { syncedOn: day, hours, faults,
    read: [...done, ...todo] });
  return { job: `social-insights:${order}`, slot: day, state:
    Object.keys(faults).length ? "retrying" : "done" };
}

/** The daily job: each social order's insights, once a day (the
 * client's own calendar day, in `zone`). */
export async function insightsJobs(e: JobEnv, _row: JobRow, client: string,
  at: string, zone: string): Promise<JobRan[]> {
  const p = e.ports.insightsSync;
  if (!p) return [];
  const out: JobRan[] = [];
  for (const order of await p.orders(client)) {
    const ran = await one(e.records, p, client, order, at, zone);
    if (ran) out.push(ran);
  }
  return out;
}

/** The sync's doors over the scheduling order's own: its orders, the
 * profile and platforms of each, and Zernio's best times. */
export function insightsFromSchedule(p: SchedulePorts): InsightsPorts {
  return { orders: (c) => p.orders(c),
    account: async (c, o) => {
      const cfg = await p.config(c, o);
      return cfg.closed || cfg.noForm ? undefined
        : { profileId: cfg.profileId, platforms: cfg.platforms };
    },
    bestTime: (profileId, platform) => p.zernio.bestTime({ profileId,
      platform }) };
}
