// The first reading or approval of a piece, asked before any talk on it
// exists. A throw or silence there is an unanswered ask like any other:
// counted on a talk kept by the caller, asked again on the one clock, told
// to the account manager once used up, and gone once it is answered.
import { mute } from "./own-words";
import {
  marketingTalkAsk, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingHeldOver, marketingTalkReleased, marketingTalksHeldTold,
  marketingTalkWoken,
  type MarketingStore,
} from "@payroll/marketing/marketing";

export type FirstAsk = {
  store: MarketingStore; client: string; order: string;
  /** The talk's id and channel; `reader` is asked, `writer` waits. */
  id: string; channel: "search-change-set" | "ad-reading";
  reader: string; writer: string; shelf: "search" | "ads";
  /** What the account manager reads it was. */
  what: string;
  now: () => string;
  kept: MarketingTalk | undefined;
  keep: (t: MarketingTalk | undefined) => Promise<void>;
};

/** The row of an asking that has now been answered has no cause left. */
async function closed(o: FirstAsk) {
  const l = await o.store.list(o.client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(`talk ${o.id}`)
    && a.closedAt === undefined);
  if (!l.ok) throw new Error(l.message);
  for (const { record } of l.records) {
    if (!await marketingHeldOver(o.store, o.client, record.subject,
      "the first reading was answered", o.now())) {
      throw new Error(`talk-held/${record.subject} could not be closed`);
    }
  }
}

/** `call()` as `reader`'s asking. Throws while it is unanswered. */
export async function firstAsk<T>(o: FirstAsk, call: () => Promise<T>,
  spoken: (got: T) => boolean): Promise<T> {
  let t = o.kept ?? marketingTalkOpen({ id: o.id, client: o.client,
    channel: o.channel, opener: o.writer, to: o.reader,
    jobNumber: o.order, event: "answerer",
    question: `${o.what} waits to be read.` }, o.now());
  if (o.kept) {
    t = await marketingTalkReleased(o.store, o.client, t);
    t = await marketingTalkWoken(o.store, o.client, t, o.now());
    await o.keep(t);
  }
  let last = t;
  const told = () => marketingTalksHeldTold(o.store, o.client, [last],
    `${o.what}, order ${o.order}`, o.now(), o.shelf, o.order);
  try {
    const { got } = await marketingTalkAsk(t, o.reader, call, spoken,
      o.now, async (x) => {
        last = x;
        await o.keep(x);
      });
    if (got === null) {
      throw mute(o.reader);
    }
    if (o.kept !== undefined || last !== t) {
      await o.keep(undefined);
      await closed(o);
    }
    return got;
  } catch (e) {
    await told();
    throw e;
  }
}
