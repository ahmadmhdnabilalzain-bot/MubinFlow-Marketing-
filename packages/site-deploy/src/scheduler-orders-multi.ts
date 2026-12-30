// The order rules over every service's orders (LEDGER 4rg, 4rm, 4sy):
// the 24-hour reminder, the 30-day close and the 7-day question read
// one list of facts. Each service's machine adds its own watch; the
// scheduler asks them all, and a close goes to the watch that said the
// order. A watch that cannot be read is skipped, never the others.
import type { OrderFacts, OrderWatch } from "./scheduler-orders";

/** One watch of many. A close reaches the watch that listed the order.
 * `rest` is asked last, and only for the orders no other one said. */
export function combineWatches(watches: readonly OrderWatch[],
  rest?: OrderWatch): OrderWatch {
  const owner = new Map<string, OrderWatch>();
  const link = watches.find((w) => w.supportLink)?.supportLink;
  return {
    async facts(client): Promise<OrderFacts[]> {
      const out: OrderFacts[] = [];
      for (const w of [...watches, ...(rest ? [rest] : [])]) {
        let got: OrderFacts[] = [];
        try { got = await w.facts(client); } catch { continue; }
        if (w === rest) {
          const said = new Set(out.map((f) => f.order));
          got = got.filter((f) => !said.has(f.order));
        }
        for (const f of got) owner.set(`${client}/${f.order}`, w);
        out.push(...got);
      }
      return out;
    },
    async close(client, order, at) {
      await owner.get(`${client}/${order}`)?.close?.(client, order, at);
    },
    ...(link ? { supportLink: link } : {}),
  };
}

/** What a machine that keeps its own records says of an order. */
export type KeptOrder = { order: string; job?: string; paid: boolean;
  waiting: boolean; owes?: { en: string; ar: string }; since: string;
  lastClientActionAt?: string; approved?: boolean; roundsUsed?: number;
  lastRoundAt?: string };

/** A watch over a machine's own records: `list` gives the orders still
 * open, `close` marks the machine's record closed so it runs no step. */
export function keptOrderWatch(o: {
  list(client: string): Promise<KeptOrder[]>;
  close(client: string, order: string, at: string): Promise<void>;
  supportLink?: string;
}): OrderWatch {
  return {
    async facts(client) {
      return (await o.list(client)).map((k) => ({ order: k.order,
        ...(k.job ? { job: k.job } : {}), paid: k.paid,
        waiting: k.waiting, ...(k.owes ? { owes: k.owes } : {}),
        waitingSince: k.since,
        lastClientActionAt: k.lastClientActionAt ?? k.since,
        approved: k.approved ?? false, roundsUsed: k.roundsUsed ?? 0,
        ...(k.lastRoundAt ? { lastRoundAt: k.lastRoundAt } : {}) }));
    },
    close: o.close,
    ...(o.supportLink ? { supportLink: o.supportLink } : {}),
  };
}
