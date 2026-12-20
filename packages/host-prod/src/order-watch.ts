// The scheduler's order rules over every service's orders (LEDGER 4rg,
// 4rm, 4sy). The website's watch reads the flow's order files; the
// social, search and logo orders keep their own records, read here;
// any other machine adds its watch through `RunnerWiring.watches`.
import {
  combineWatches, keptOrderWatch, type KeptOrder, type OrderWatch,
} from "@payroll/marketing-site-deploy";
import {
  logoEvents, logoOrderWatch, nextSearchStep, SCHEDULE_ORDERS,
  type ScheduleOrderRecord, type SearchOrder, type SocialRecord,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import type { RunnerWiring } from "./runner-steps";

/** The social orders of a client, as the rules read them. */
export function socialWatch(h: ProdHost, w: RunnerWiring):
OrderWatch | null {
  const p = w.social;
  if (!p) return null;
  const records = pgRecords(h.db, h.time.iso);
  return keptOrderWatch({
    async list(client) {
      const out: KeptOrder[] = [];
      for (const order of await p.orders(client)) {
        const rec = await records.get<SocialRecord>("social-order",
          `${client}/${order}`);
        if (!rec || rec.closed || rec.done) continue;
        const f = await p.facts(client, order);
        out.push({ order, paid: f.paid, since: rec.since,
          waiting: !f.briefConfirmed || !f.paid,
          approved: rec.pieces.length > 0
            && rec.pieces.every((x) => x.status === "approved") });
      }
      return out;
    },
    async close(client, order, at) {
      const key = `${client}/${order}`;
      const rec = await records.get<SocialRecord>("social-order", key);
      await records.put("social-order", key, { ...(rec ?? { step:
        "closed", since: at, pieces: [] }), closed: true });
    },
  });
}

/** The search orders of a client that the host can list. */
export function searchWatch(h: ProdHost, w: RunnerWiring):
OrderWatch | null {
  const open = w.search?.open;
  if (!open) return null;
  const records = pgRecords(h.db, h.time.iso);
  return keptOrderWatch({
    async list(client) {
      const out: KeptOrder[] = [];
      for (const o of await open(client)) {
        const rec = await records.get<SearchOrder>("search-order",
          `${client}/${o.order}`);
        if (rec?.stuck || rec?.closed) continue;
        const next = rec ? nextSearchStep(rec) : null;
        out.push({ order: o.order, paid: rec?.paid ?? false,
          since: o.since, waiting: rec ? next?.who === "client" : true,
          approved: rec ? next === null : false });
      }
      return out;
    },
    async close(client, order, at) {
      const key = `${client}/${order}`;
      const rec = await records.get<SearchOrder>("search-order", key);
      if (rec) await records.put("search-order", key, { ...rec,
        closed: true, log: [...rec.log, `closed ${at}`] });
    },
  });
}

/** The logo orders of this host, over its own records. */
export function logoWatch(h: ProdHost): OrderWatch {
  const records = pgRecords(h.db, h.time.iso);
  return logoOrderWatch(logoEvents(records), records, h.time.iso);
}

/** The scheduling and campaigns orders, over their own records: an
 * order waits on the client until the accounts are linked and every
 * planned piece is approved; the close marks the order's record. */
export function scheduleWatch(h: ProdHost): OrderWatch {
  const records = pgRecords(h.db, h.time.iso);
  type State = { since: string; linked: unknown[];
    planned: Record<string, unknown>; approvals: Record<string, unknown> };
  return keptOrderWatch({
    async list(client) {
      const out: KeptOrder[] = [];
      for (const { key, value: rec } of await records.list<
        ScheduleOrderRecord>(SCHEDULE_ORDERS)) {
        if (!key.startsWith(`${client}/`) || rec.closed) continue;
        const order = key.slice(client.length + 1);
        const s = await records.get<State>("schedule-order", key);
        const planned = Object.keys(s?.planned ?? {});
        const approved = planned.length > 0
          && planned.every((id) => s!.approvals[id]);
        out.push({ order, paid: true, since: s?.since
          ?? `${rec.periodStart}T00:00:00+04:00`,
        waiting: !s || s.linked.length === 0 || !approved, approved });
      }
      return out;
    },
    async close(client, order, at) {
      const key = `${client}/${order}`;
      const rec = await records.get<ScheduleOrderRecord>(SCHEDULE_ORDERS,
        key);
      if (rec) await records.put(SCHEDULE_ORDERS, key, { ...rec,
        closed: true });
      void at;
    },
  });
}

/** Every watch of this host, as one. */
export function allOrderWatch(h: ProdHost, w: RunnerWiring):
OrderWatch | undefined {
  const list = [w.orders, socialWatch(h, w), searchWatch(h, w), logoWatch(h),
    scheduleWatch(h),
    ...(w.watches ?? [])].filter((x): x is OrderWatch => !!x);
  return list.length > 0 ? combineWatches(list) : undefined;
}
