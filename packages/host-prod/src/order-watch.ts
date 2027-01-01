// The scheduler's order rules over every service's orders (LEDGER 4rg,
// 4rm, 4sy). The website's watch reads the flow's order files; the
// social, search and logo orders keep their own records, read here;
// any other machine adds its watch through `RunnerWiring.watches`.
import { marketingClientLine } from "@payroll/contract";
import {
  combineWatches, keptOrderWatch, type KeptOrder, type OrderWatch,
} from "@payroll/marketing-site-deploy";
import {
  closeSocialOrder, isSocialClosed, logoEvents, logoOrderWatch,
  nextSearchStep, type SearchOrder, type SocialRecord,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { clientFileWatch } from "./client-file-watch";
import { pgRecords } from "./kv";
import type { RunnerWiring } from "./runner-steps";
import { unpaidWatch } from "./unpaid-watch";

const line = (id: string) => {
  const { en, ar } = marketingClientLine(id);
  return { en, ar };
};

/** What a search order asks of its client at each of their steps. */
const SEARCH_OWES: Record<string, string> = {
  brief: "search-watch.brief", readback: "search-watch.readback",
  payment: "logo-watch.payment", "client-approval": "search-watch.approve",
  "fix-approval": "search-watch.fix" };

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
        // the close is its own record: a save of this one cannot undo it
        if (await isSocialClosed(records, client, order)) continue;
        const f = await p.facts(client, order);
        out.push({ order, paid: f.paid, since: rec.since,
          owes: line(f.briefConfirmed ? "logo-watch.payment"
            : "order.step.intake"),
          waiting: !f.briefConfirmed || !f.paid,
          approved: rec.pieces.length > 0
            && rec.pieces.every((x) => x.status === "approved") });
      }
      return out;
    },
    // one once-only insert, then the flag: never lost to the job's save
    close: (client, order, at) => closeSocialOrder(records, client, order,
      at),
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
        const owes = SEARCH_OWES[next?.id ?? "brief"];
        // the client's wait begins when they were last shown something to
        // answer: time we took before that is not theirs
        const since = [o.since, rec?.shownAt, rec?.fix?.at]
          .filter((x): x is string => Boolean(x)).sort().at(-1)!;
        out.push({ order: o.order, paid: rec?.paid ?? false, since,
          ...(owes ? { owes: line(owes) } : {}),
          waiting: rec ? next?.who === "client" : true,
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

/** Every watch of this host, as one. */
export function allOrderWatch(h: ProdHost, w: RunnerWiring):
OrderWatch | undefined {
  // first, so that a machine's own watch of the same order closes it
  const files = clientFileWatch(h.ports.store);
  const list = [files, w.orders, socialWatch(h, w), searchWatch(h, w),
    logoWatch(h), ...(w.watches ?? [])]
    .filter((x): x is OrderWatch => !!x);
  return combineWatches(list, unpaidWatch(h, w));
}
