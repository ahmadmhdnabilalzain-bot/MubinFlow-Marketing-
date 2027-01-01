// Something the client sent back that no maker's step takes up (the
// service it belongs to is not running): one row to the account manager
// with their words, so they never vanish.
import { marketingClientOrders, marketingRowsOf } from "./order-of";
import { marketingChangeWork } from "./piece-work";
import type { MarketingClientChange } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingClientQuote, marketingClientRow, MARKETING_ROW_ROOM,
} from "./consent-row";
import { marketingNewestBack } from "./newest-back";
import { marketingKeptAll } from "./talks-read";
import type { MarketingStore, MarketingStoreOps } from "../ports";

/** Each document a change sent back, a post's parts included. */
const sent = (c: MarketingClientChange) => c.about.type === "document"
  ? [c.about] : c.about.returned ?? [];

type Part = ReturnType<typeof sent>[number];

/** Whether the part's own order still holds that version as returned;
 * where it cannot be told whose it is, any order's counts. */
export async function marketingPartBack(
  store: Pick<MarketingStoreOps, "get" | "list">,
  c: MarketingClientChange,
  p: { version: number; period?: string | undefined },
  docs: Parameters<typeof marketingNewestBack>[0]) {
  const work = await marketingChangeWork(store, c, p.period);
  const all = await marketingClientOrders(store, c.client);
  const asked = work.jobNumber || all.length === 0 ? [work] : all;
  return asked.some((o) => {
    const { mine, unknown } = marketingRowsOf(docs, o, all);
    return marketingNewestBack([...mine, ...unknown])
      .some((d) => d.envelope.version === p.version);
  });
}

/** Still waiting on a maker: returned, and no newer version filed. */
async function stillBack(store: MarketingStore,
  c: MarketingClientChange, p: Part) {
  const client = c.client;
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === p.artifact && d.key === p.key);
  return l.ok && await marketingPartBack(store, c, p,
    l.records.map((r) => r.record));
}

const made = (steps: readonly MarketingStep[], p: Part) => steps.some((s) =>
  s.kind === "submit" && s.artifact === p.artifact
  && s.version === p.version && s.key === p.key);

async function tell(store: MarketingStore, c: MarketingClientChange,
  p: Part, at: string) {
  const head = `No maker takes up the returned ${p.artifact}: its service `
    + "is not running. Open its order, or answer settled to give it back.";
  const whole = `${head} ${marketingClientQuote(c.wordsData)}`;
  if (!await marketingClientRow(store, c.client,
    `unmade ${c.id} ${p.artifact}`,
    whole.length <= MARKETING_ROW_ROOM ? whole : head, at,
    { words: c.wordsData, at: c.at })) {
    throw new Error("the account manager could not be told");
  }
}

/** Files the rows the open steps of this walk call for. */
export async function marketingUnmadeTold(store: MarketingStore,
  client: string, steps: readonly MarketingStep[], at: string) {
  // unread, it is noted and its own row tells the manager
  const l = await marketingKeptAll(store, client, "client-change");
  if (l.is === "unread") return;
  for (const { record: c } of l.records) {
    for (const p of sent(c)) {
      if (!made(steps, p) && await stillBack(store, c, p)) {
        await tell(store, c, p, at);
      }
    }
  }
}
