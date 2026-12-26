// A row about consent closes by itself once a later reading has lifted
// what it was filed for.
import type { MarketingAlarm, MarketingConsent } from "@payroll/contract";
import { marketingAsksOf, marketingAskSubject } from "./consent-asks";
import { marketingPicturesHeld } from "./consent-order";
import { marketingConsentSettle } from "./consent-record";
import { marketingMessageKey, MARKETING_STANDING }
  from "./consent-state";
import type { MarketingStore } from "../ports";

const WORDS = "consent words ";
const ASKS = "consent asks ";
const ORDER = "order pictures ";
const PIECE = "piece ";

type Cause = (subject: string) => Promise<boolean>;

/** A message's row: it was read, and each picture it held has since had
 * its own yes. */
function wordsLifted(store: MarketingStore, client: string,
  all: readonly MarketingConsent[], none: boolean): Cause {
  return async (subject) => {
    const key = subject.slice(WORDS.length);
    const read = await store.get(client, "consent-read", key);
    const said = await store.list(client, "consent-said",
      (s) => marketingMessageKey(s.chat, s.at) === key
        && (s.says === "no" || s.says === "unclear"));
    if (!said.ok || (read.ok && !read.record.done)) return false;
    if (!read.ok && !said.records.length) return false;
    const yes = (since: string, subject?: string) => all.filter((q) =>
      (!subject || q.subject === subject) && q.askedAt > since)
      .at(-1)?.answer === "yes";
    // an early no: every picture there has had its own yes since
    return said.records.every(({ record: s }) =>
      s.subject === MARKETING_STANDING ? none && yes(s.at)
        : yes(s.at, s.subject));
  };
}

function asksLifted(all: readonly MarketingConsent[]): Cause {
  return async (subject) => all.some((q) => {
    const same = marketingAsksOf(all, q.kind, q.subject);
    const last = same.at(-1)!.answer;
    return marketingAskSubject(q) === subject
      && (last === "yes" || last === "no");
  });
}

export async function marketingConsentLift(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const open = await store.list(client, "alarm", (a: MarketingAlarm) =>
    a.kind === "talk-held" && !a.closedAt && !a.answer
    && [WORDS, ASKS, ORDER, PIECE].some((s) => a.subject.startsWith(s)));
  if (!open.ok || !open.records.length) return;
  const all = await marketingConsentSettle(store, client);
  if (!all) return;
  const none = await marketingPicturesHeld(store, client) === 0;
  for (const { record, version } of open.records) {
    const s = record.subject;
    const lifted = s.startsWith(ORDER) || s.startsWith(PIECE) ? none
      : s.startsWith(ASKS) ? await asksLifted(all)(s)
        : await wordsLifted(store, client, all, none)(s);
    if (lifted) {
      await store.replace(client, "alarm", { ...record, closedAt: at },
        version);
    }
  }
}
