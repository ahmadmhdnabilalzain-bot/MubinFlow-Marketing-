// Where one thing stands, from the question we asked, what the client
// wrote and what the answering agents declared. A yes is only an answer
// in the chat that was asked, declared yes, with no word of refusal. A
// declared no holds from any chat. Everything else is doubt.
import { createHash } from "node:crypto";
import type {
  MarketingConsent, MarketingConsentAnswer, MarketingConsentSaid,
} from "@payroll/contract";
import type { MarketingChats } from "./consent-chats";
import { marketingRefusalWord } from "./consent-words";
import { marketingTheirs as theirs } from "./consent-unread";

export type MarketingSaidSoFar = readonly MarketingConsentSaid[];
/** The subject a refusal said before any picture existed is kept by. */
export const MARKETING_STANDING = "standing";
/** The key one message is kept by. */
export const marketingConsentKey = (...of: string[]): string =>
  createHash("sha256").update(of.join("\n")).digest("base64url");
export const marketingMessageKey = (chat: string, at: string): string =>
  marketingConsentKey(chat, at);
/** The subject of the hold while a message is still being read. */
export const MARKETING_ASKING = "asking";
const of = (said: MarketingSaidSoFar, subject: string) =>
  said.filter((s) => s.subject === subject || s.subject === "*");

/** The client's answer to `q`: its messages in the chat asked, up to the
 * next thing we wrote there. */
export function marketingAnswerOf(q: Pick<MarketingConsent,
  "chat" | "after">, chats: MarketingChats) {
  const since = (chats[q.chat] ?? []).slice(q.after[q.chat] ?? 0);
  const next = since.findIndex((l) => l.from === "agent");
  return { closed: next >= 0,
    answer: (next < 0 ? since : since.slice(0, next)).filter(theirs) };
}

/** A declared no, or a doubt, said since. */
export function marketingAgainst(said: MarketingSaidSoFar,
  subject: string, since: string): "no" | "unclear" | null {
  const mine = of(said, subject).filter((s) => s.at >= since);
  if (mine.some((s) => s.says === "no")) return "no";
  return mine.some((s) => s.says === "unclear") ? "unclear" : null;
}

/** The words of the client's latest message that said no to it. */
export function marketingRefusalOf(chats: MarketingChats,
  said: MarketingSaidSoFar, subject: string): string {
  const no = of(said, subject).filter((s) => s.says === "no")
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  return no ? (chats[no.chat] ?? []).filter((l) => l.at === no.at
    && theirs(l)).map((l) => l.text).join(" ") : "";
}

/** The words that refused: the latest message that said no to it, else
 * the answer on record. A no by phone has no words of theirs. */
export function marketingNoWords(chats: MarketingChats,
  said: MarketingSaidSoFar, q: Pick<MarketingConsent,
    "subject" | "reply" | "phone">): string {
  return marketingRefusalOf(chats, said, q.subject)
    || (q.phone ? "" : q.reply ?? "");
}

/** Whether what they answered is still waiting for our reading: a
 * message being read, or one nothing has read yet. That is our silence,
 * not their answer. */
export function marketingAnswerPending(q: Pick<MarketingConsent,
  "chat" | "after" | "kind">, chats: MarketingChats,
  said: MarketingSaidSoFar): boolean {
  return marketingAnswerOf(q, chats).answer.some((l) => {
    const mine = said.filter((s) => s.chat === q.chat && s.at === l.at);
    return mine.some((s) => s.subject === MARKETING_ASKING)
      || (!mine.length && q.kind !== "list");
  });
}

/** The answer on a question of ours as it now stands. A no is kept. */
export function marketingConsentNow(q: MarketingConsent,
  chats: MarketingChats, said: MarketingSaidSoFar):
  { answer: MarketingConsentAnswer; reply: string } {
  if (q.answer === "no") return { answer: "no", reply: q.reply ?? "" };
  const a = marketingAnswerOf(q, chats);
  const whole = a.answer.map((l) => l.text).join("\n");
  const reply = whole.length > 4000 ? "" : whole;
  if (q.phone?.says === "no") return { answer: "no", reply };
  const against = marketingAgainst(said, q.subject,
    q.phone?.at ?? q.askedAt);
  if (against) return { answer: against, reply };
  if (q.phone) return { answer: "yes", reply: "said by phone" };
  if (marketingAnswerPending(q, chats, said)) {
    return { answer: "open", reply };
  }
  if (!a.answer.length) {
    return { answer: a.closed ? "closed" : "open", reply };
  }
  const yes = reply !== "" && a.answer.every((l) => of(said, q.subject)
    .some((s) => s.chat === q.chat && s.at === l.at && s.says === "yes")
    && !marketingRefusalWord(l.text));
  return { answer: yes ? "yes" : "unclear", reply };
}
