// Where one thing stands, from the question we asked, what the client
// wrote and what the answering agents declared. A yes is only an answer
// in the chat that was asked, declared yes, with no word of refusal. A
// declared no holds from any chat. Everything else is doubt.
import { createHash } from "node:crypto";
import type {
  MarketingConsent, MarketingConsentAnswer, MarketingConsentSaid,
} from "@payroll/contract";
import type { MarketingChatLine, MarketingChats } from "./consent-chats";
import { marketingNet, marketingRefusalWord } from "./consent-words";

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
const theirs = (l: MarketingChatLine) =>
  l.from === "client" && !l.text.startsWith("[the client ");

/** The client's answer to `q`: its messages in the chat asked, up to the
 * next thing we wrote there. */
export function marketingAnswerOf(q: Pick<MarketingConsent,
  "chat" | "after">, chats: MarketingChats) {
  const since = (chats[q.chat] ?? []).slice(q.after[q.chat] ?? 0);
  const next = since.findIndex((l) => l.from === "agent");
  return { closed: next >= 0,
    answer: (next < 0 ? since : since.slice(0, next)).filter(theirs) };
}

/** A declared no, or a doubt: declared, or caught by the net in a
 * message no agent declared anything about. */
export function marketingAgainst(chats: MarketingChats,
  said: MarketingSaidSoFar, subject: string, since: string):
  "no" | "unclear" | null {
  const mine = of(said, subject).filter((s) => s.at >= since);
  if (mine.some((s) => s.says === "no")) return "no";
  if (mine.some((s) => s.says === "unclear")) return "unclear";
  const declared = new Set(said.map((s) => `${s.chat} ${s.at}`));
  const caught = Object.entries(chats).some(([chat, lines]) =>
    lines.some((l) => theirs(l) && l.at > since
      && !declared.has(`${chat} ${l.at}`) && marketingNet(l.text)));
  return caught ? "unclear" : null;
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
  const against = marketingAgainst(chats, said, q.subject,
    q.phone?.at ?? q.askedAt);
  if (against) return { answer: against, reply };
  if (q.phone) return { answer: "yes", reply: "said by phone" };
  if (!a.answer.length) {
    return { answer: a.closed ? "closed" : "open", reply };
  }
  const yes = reply !== "" && a.answer.every((l) => of(said, q.subject)
    .some((s) => s.chat === q.chat && s.at === l.at && s.says === "yes")
    && !marketingRefusalWord(l.text));
  return { answer: yes ? "yes" : "unclear", reply };
}
