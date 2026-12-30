// A thing is asked about twice and no more. After a second answer that is
// neither a plain yes nor a no, one row goes to the account manager, who
// asks by phone and declares; until then the picture stays held.
import type {
  MarketingAskKind, MarketingConsent,
} from "@payroll/contract";
import { marketingPrint } from "./consent-record";
import {
  marketingClientRow, marketingOneLine, MARKETING_ROW_ROOM,
} from "./consent-row";
import { marketingPlain } from "./consent-words";
import type { MarketingStore } from "../ports";

const ASKS = 2;
/** The account manager's declarations after the call. */
export const MARKETING_PHONE_YES = "the client said yes by phone";
export const MARKETING_PHONE_NO = "the client said no by phone";

export const marketingAsksOf = (all: readonly MarketingConsent[],
  kind: MarketingAskKind, subject: string) => all
  .filter((r) => r.kind === kind && r.subject === subject)
  .sort((a, b) => a.askedAt.localeCompare(b.askedAt));

const clear = (r: MarketingConsent) => r.answer === "yes"
  || r.answer === "no";

/** Asked twice since the last clear answer. */
export function marketingAsksSpent(same: readonly MarketingConsent[]) {
  const last = same.map(clear).lastIndexOf(true);
  return same.length - last - 1 >= ASKS;
}

export const marketingAskSubject = (r: Pick<MarketingConsent,
  "kind" | "subject">) =>
  `consent asks ${marketingPrint(Buffer.from(`${r.kind} ${r.subject}`))}`;

/** The one row: what was asked, of what, and what the client wrote. */
export async function marketingAskRow(store: MarketingStore,
  client: string, same: readonly MarketingConsent[], at: string) {
  const last = same.at(-1)!;
  const marks = await store.list(client, "picture-marks");
  const name = (marks.ok ? marks.records : []).flatMap((r) =>
    r.record.uploads).find((u) => u.print === last.subject)?.name
    ?? (last.kind === "page" ? last.subject : "a picture they sent");
  const said = marketingOneLine(same.flatMap((r) => r.reply ?? [])
    .join(" / "));
  const ask = `Ask by phone, then answer "${MARKETING_PHONE_YES}" or `
    + `"${MARKETING_PHONE_NO}".`;
  const whole = `${name}: asked twice. They wrote: ${said || "nothing"}. `
    + ask;
  const figures = whole.length <= MARKETING_ROW_ROOM ? whole
    : `A picture: asked twice; their words are shown below. ${ask}`;
  const subject = marketingAskSubject(last);
  await marketingClientRow(store,
      client, subject, figures, at, said ? { words: said, at }
        : undefined);
}

/** Files the row for every thing asked twice with no clear answer. */
export async function marketingAskRows(store: MarketingStore,
  client: string, all: readonly MarketingConsent[]) {
  for (const r of all) {
    const same = marketingAsksOf(all, r.kind, r.subject);
    if (same.at(-1) !== r || !marketingAsksSpent(same)) continue;
    if (r.answer === "unclear" || r.answer === "closed") {
      await marketingAskRow(store, client, same, r.askedAt);
    }
  }
}

/** What the row's answer declares of the latest question, if anything. */
export async function marketingPhoneSaid(store: MarketingStore,
  client: string, q: MarketingConsent, all: readonly MarketingConsent[]):
  Promise<MarketingConsent["phone"]> {
  if (marketingAsksOf(all, q.kind, q.subject).at(-1)?.id !== q.id) {
    return undefined;
  }
  const row = await store.get(client, "alarm",
    `talk-held/${marketingAskSubject(q)}`);
  const a = row.ok ? row.record.answer : undefined;
  if (!a) return undefined;
  const words = marketingPlain(a.words).replace(/\.$/, "");
  return words === MARKETING_PHONE_YES ? { says: "yes", at: a.at }
    : words === MARKETING_PHONE_NO ? { says: "no", at: a.at } : undefined;
}
