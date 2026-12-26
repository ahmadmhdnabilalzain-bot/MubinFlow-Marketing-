// The one permission door (yes or no): may this thing be used? It asks
// the record of consent by the thing's own print, never by a name an
// agent gives. The latest question about the thing decides.
import type { MarketingConsent, MarketingAskKind }
  from "@payroll/contract";
import {
  marketingClientChats, type MarketingChats,
} from "./consent-chats";
import { marketingConsentSettle } from "./consent-record";
import { marketingClientQuote } from "./consent-row";
import {
  marketingAgainst, marketingAnswerPending, marketingNoWords, marketingRefusalOf,
  MARKETING_ASKING,
  MARKETING_STANDING,
  type MarketingSaidSoFar,
} from "./consent-state";
import { marketingUnreadLines } from "./consent-unread";
import type { MarketingStore } from "../ports";

export type MarketingThingAsked = { kind: MarketingAskKind;
  subject: string; id?: string | undefined };
/** `needsYes`: only a recorded yes allows it. Else `standing` allows it
 * until the client takes it back after `since`. */
export type MarketingRule = { needsYes: boolean; standing: string;
  since?: string | undefined;
  /** Their own yes to the page it was taken from stands for it. */
  ofPage?: boolean | undefined };
export type MarketingMay =
  | { ok: true; line: string; yes: boolean; id?: string; words?: string }
  | { ok: false; why: string; no: boolean };

const ASK_AGAIN = "ask the client, plainly, about this very thing";
const no = (why: string, refused = false): MarketingMay =>
  ({ ok: false, why: `${why}: ${ASK_AGAIN}`, no: refused });

/** The verdict from records already settled. While something the
 * client wrote is being read, or nothing has read it, nothing is used. */
export function marketingMayFrom(all: readonly MarketingConsent[],
  chats: MarketingChats, said: MarketingSaidSoFar,
  thing: MarketingThingAsked, rule: MarketingRule): MarketingMay {
  const may = verdict(all, chats, said, thing, rule);
  if (!may.ok) return may;
  return said.some((s) => s.subject === MARKETING_ASKING)
    || marketingUnreadLines(chats, said).length
    ? no("the client's answer is unclear, still being read") : may;
}

function verdict(all: readonly MarketingConsent[],
  chats: MarketingChats, said: MarketingSaidSoFar, thing: MarketingThingAsked,
  rule: MarketingRule): MarketingMay {
  const same = (r: MarketingConsent) => r.kind === thing.kind
    && r.subject === thing.subject;
  const named = thing.id === undefined ? undefined
    : all.find((r) => r.id === thing.id);
  if (thing.id !== undefined && !(named && same(named))) {
    return no("that question was not about this thing");
  }
  const latest = all.filter(same).at(-1);
  if (latest) {
    if (latest.answer !== "yes") {
      const is = marketingAnswerPending(latest, chats, said)
        ? "unclear, still being read" : latest.answer;
      const theirs = latest.answer === "no" ? marketingClientQuote(
        marketingNoWords(chats, said, latest)) : "";
      return no(`the client's answer is ${is}${theirs
        ? ` (${theirs})` : ""}`, latest.answer === "no");
    }
    const words = latest.reply ?? "";
    return { ok: true, line: `client: ${words}`, yes: true,
      id: latest.id, words };
  }
  if (rule.needsYes) return no("the client has not said yes to it");
  if (!rule.ofPage && said.some((s) => s.subject === MARKETING_STANDING)) {
    return no("the client's answer is unclear, said before any picture "
      + "was there");
  }
  const against = marketingAgainst(said, thing.subject,
    rule.since ?? "");
  if (against) {
    const theirs = against === "no" ? marketingClientQuote(
      marketingRefusalOf(chats, said, thing.subject)) : "";
    return no(`the client's answer is ${against}${theirs
      ? ` (${theirs})` : ""}`, against === "no");
  }
  return { ok: true, line: `client: ${rule.standing}`, yes: false };
}

/** Settles the records from the chats and gives the verdict. Anything
 * that cannot be read allows nothing. */
export async function marketingConsentMay(store: MarketingStore,
  client: string, thing: MarketingThingAsked, rule: MarketingRule):
  Promise<MarketingMay> {
  const all = await marketingConsentSettle(store, client);
  if (!all) return no("what the client said cannot be read");
  const said = await store.list(client, "consent-said");
  if (!said.ok) return no("what the client said cannot be read");
  return marketingMayFrom(all, await marketingClientChats(store, client),
    said.records.map((r) => r.record), thing, rule);
}
