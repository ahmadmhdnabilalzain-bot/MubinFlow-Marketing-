// Something the client sent back that no maker's step takes up (the
// service it belongs to is not running): one row to the account manager
// with their words, so they never vanish.
import type { MarketingClientChange } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingClientQuote, marketingClientRow, MARKETING_ROW_ROOM,
} from "./consent-row";
import { marketingKeptAll } from "./talks-read";
import type { MarketingStore } from "../ports";

/** Each document a change sent back, a post's parts included. */
const sent = (c: MarketingClientChange) => c.about.type === "document"
  ? [c.about] : c.about.returned ?? [];

type Part = ReturnType<typeof sent>[number];

/** Still waiting on a maker: returned, and no newer version filed. */
async function stillBack(store: MarketingStore, client: string, p: Part) {
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === p.artifact && d.key === p.key
    && d.envelope.version >= p.version);
  return l.ok && l.records.length > 0 && l.records.every(({ record: d }) =>
    d.envelope.version === p.version
    && d.envelope.status === "changes-requested");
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
      if (!made(steps, p) && await stillBack(store, client, p)) {
        await tell(store, c, p, at);
      }
    }
  }
}
