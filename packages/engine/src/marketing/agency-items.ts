// Agency items: work items rebuilt from the task log, and the audit
// trail's release marks. Source read (2026-12-10): the `flow-metrics`
// framework and the `ops-review` template of this repository (the
// log extract: created, started, review in, done, rework). The task
// log of `contract` fixes the states and the Gulf time form
// `YYYY-MM-DD HH:mm`; the audit trail of `marketing` fixes the entry
// kinds. Rework is a backward move in the flow, as the log defines it.
import type { MarketingAuditEntry } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why an item list could not be built. */
export type MarketingItemCode = "bad-time" | "out-of-order" | "bad-input";

/** One row of the task log: its two tables joined on `n`. */
export type MarketingTaskMove = {
  n: number; taskId: string; owner: string; from: string; to: string;
  timestamp: string; reason?: string | null;
};

/** One work item as the metrics read it. Times are Gulf time text. */
export type MarketingItem = {
  id: string; owner: string; created: string;
  started?: string; reviewIn?: string; signedOff?: string;
  done?: string;
  rework: boolean; cancelled: boolean;
  /** Spans in progress, as [from, to] times. A span still `open` has
   * no end yet: it runs to the end of whatever period is read. */
  spans: { from: string; to: string; open?: true }[];
};

const FLOW = ["queued", "in-progress", "in-review", "signed-off",
  "delivered"];

/** A Gulf time as milliseconds, or null when it is not one. */
export function marketingGulfMs(t: unknown): number | null {
  if (typeof t !== "string"
    || !/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/.test(t)) return null;
  const ms = Date.parse(`${t.replace(" ", "T")}:00Z`);
  return Number.isNaN(ms) ? null : ms;
}

/** The task log's two tables joined on `n`; null when they differ. */
export function marketingJoinTaskLog(body: {
  rows: { moves: readonly { n: number; taskId: string; owner: string;
    from: string; to: string }[];
  times: readonly { n: number; timestamp: string;
    reason: string | null }[] };
}): MarketingTaskMove[] | null {
  const out: MarketingTaskMove[] = [];
  for (const m of body.rows.moves) {
    const t = body.rows.times.find((x) => x.n === m.n);
    if (!t) return null;
    out.push({ ...m, timestamp: t.timestamp, reason: t.reason });
  }
  return out;
}

/** The release time of each task the audit trail marks: the first
 * `release` entry that refers to it. A task with none is not listed. */
export function marketingAuditReleases(
  entries: readonly MarketingAuditEntry[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const e of entries) {
    if (e.kind !== "release") continue;
    for (const id of e.refersTo) {
      const old = out.get(id);
      if (old === undefined || e.at < old) out.set(id, e.at);
    }
  }
  return out;
}

const hasMs = (m: MarketingTaskMove) => marketingGulfMs(m.timestamp);

/** Builds the items. A task whose delivery is missing from the task
 * log but marked released in the audit trail takes the audit time (as
 * Gulf time) as its end; the trail's time is an instant, so it is
 * written back as Gulf time (UTC+4). */
export function marketingBuildItems(moves: readonly MarketingTaskMove[],
  releases: ReadonlyMap<string, string> = new Map()):
  { ok: true; items: MarketingItem[] } | MarketingRefusal<MarketingItemCode> {
  const items = new Map<string, MarketingItem>();
  let prev = -Infinity;
  for (const m of [...moves].sort((a, b) => a.n - b.n)) {
    const ms = hasMs(m);
    if (ms === null) {
      return marketingRefuse("bad-time", `Move ${m.n} has no valid time.`);
    }
    if (ms < prev) {
      return marketingRefuse("out-of-order",
        `Move ${m.n} is earlier than the move before it.`);
    }
    prev = ms;
    apply(items, m);
  }
  for (const [id, at] of releases) {
    const it = items.get(id);
    if (it && it.done === undefined && !it.cancelled) {
      it.done = gulf(at);
      close(it, it.done);
    }
  }
  return { ok: true, items: [...items.values()] };
}

function gulf(instant: string): string {
  const t = new Date(Date.parse(instant) + 4 * 3_600_000).toISOString();
  return `${t.slice(0, 10)} ${t.slice(11, 16)}`;
}

function close(it: MarketingItem, at: string) {
  const s = it.spans[it.spans.length - 1];
  if (!s?.open) return;
  s.to = at;
  delete s.open;
}

function apply(items: Map<string, MarketingItem>, m: MarketingTaskMove) {
  const it = items.get(m.taskId) ?? { id: m.taskId, owner: m.owner,
    created: m.timestamp, rework: false, cancelled: false, spans: [] };
  items.set(m.taskId, it);
  it.owner = m.owner;
  if (m.to === "in-progress") {
    it.started ??= m.timestamp;
    it.spans.push({ from: m.timestamp, to: m.timestamp, open: true });
  }
  if (m.from === "in-progress") close(it, m.timestamp);
  if (m.to === "in-review") it.reviewIn ??= m.timestamp;
  if (m.to === "signed-off") it.signedOff ??= m.timestamp;
  if (m.to === "delivered") it.done = m.timestamp;
  if (m.to === "cancelled") it.cancelled = true;
  if (FLOW.indexOf(m.to) >= 0 && FLOW.indexOf(m.from) > FLOW.indexOf(m.to)) {
    it.rework = true;
  }
}
