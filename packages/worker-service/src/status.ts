// What the operator's console shows, as records: a heartbeat for each
// process (what is running, what waits and why), a status for each
// client, and, in `jobs.ts`, the state and last error of each job.
import type { ServiceRecords } from "./records";
import type { ServiceSettings } from "./settings";

export type Running = { client: string; parallel: number; since: string };
export type Waiting = { client: string; why: string; since: string;
  open?: number };

/** The heartbeat of one process. */
export type Heartbeat = {
  owner: string; pid: number; startedAt: string; at: string; tick: number;
  state: "starting" | "working" | "idle" | "stopped";
  running: Running[]; waiting: Waiting[]; lastError?: string;
  /** Seconds after `at` that the heartbeat is still taken as alive. */
  aliveFor: number; settings: ServiceSettings;
};

/** A heartbeat is lost when it is older than it said it would be. */
export function heartbeatLost(h: Heartbeat, now: string): boolean {
  return Date.parse(now) - Date.parse(h.at) > h.aliveFor * 1000;
}

/** Keeps the heartbeat of this process, and what it knows of each
 * client: what ran, what waits and why. */
export function statusKeeper(records: ServiceRecords, base: {
  owner: string; startedAt: string; settings: ServiceSettings }) {
  const hb: Heartbeat = { ...base, pid: process.pid, at: base.startedAt,
    tick: 0, state: "starting", running: [], waiting: [],
    aliveFor: base.settings.heartbeatSeconds };
  const queue: Promise<unknown>[] = [];
  const flush = (at: string) => {
    hb.at = at;
    // writes keep their order; one failing never stops the next
    const w = (queue.pop() ?? Promise.resolve()).catch(() => undefined)
      .then(() => records.put("heartbeat", hb.owner, structuredClone(hb)));
    queue.push(w);
    return w;
  };
  return {
    hb,
    beat: (at: string, patch: Partial<Heartbeat> = {}) => {
      Object.assign(hb, patch);
      return flush(at);
    },
    /** What is known of one client now. */
    client: (client: string, at: string, v: { state: string;
      why?: string; open?: number }) => records.put("client-status",
      client, { client, at, by: hb.owner, ...v }),
  };
}
