// What one answer is judged against (5dq): the line's guards, the answer
// in hand and the row of a must.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingListed, marketingMust, MARKETING_PENDING,
  marketingPlainNone,
  type MarketingMustFacts } from "./intake-guards";
import { marketingExchange } from "./intake-ask-once";
import { marketingPlain } from "./consent-words";
import { marketingIntakeLine, marketingLineRefusal } from "./intake-lines";
import { marketingLicenceNeeded } from "./intake-prove";
import { marketingConfirms, marketingRetracts,
  marketingSaidBare } from "./intake-words";

type ToRead = NonNullable<
  MarketingIntakeChatState["floor"][string]["toRead"]>;

/** A story is counted in the client's own words (5dv). */
export function closeRefusal(st: MarketingIntakeChatState, field: string,
  v: string, own: string, kept = false) {
  const q = marketingIntakeLine(st.service, field)!;
  // no "pending" word decides a needed licence: the reader does. One
  // already in hand is not overwritten by it before the reader has
  if (marketingLicenceNeeded(q, st.sector) && MARKETING_PENDING.test(v)
    && st.floor[field]?.said === undefined) return undefined;
  // a story held and agreed to is judged as held, not as their yes
  return marketingLineRefusal(q, q.minWords && !kept ? own : v, kept, true);
}

export const squash = (s: string) => marketingPlain(s);

/** The client's latest messages in one go, and what we said before. */
export function latestExchange(st: MarketingIntakeChatState) {
  const said: string[] = [];
  const asked: string[] = [];
  for (let i = st.turns.length - 1; i >= 0; i -= 1) {
    const t = st.turns[i]!;
    if (t.text.startsWith("[the client ")) continue;
    if (t.from === "client") {
      if (asked.length) break;
      said.unshift(t.text);
    } else if (said.length) asked.unshift(t.text);
  }
  return { said, asked: squash(asked.join(" ")) };
}

/** The must this answer to this line does not meet. */
export function unmet(st: MarketingIntakeChatState, field: string, v: string,
  facts: MarketingMustFacts) {
  const q = marketingIntakeLine(st.service, field)!;
  return marketingMust(q, marketingSaidBare(v), v, facts);
}

/** Why this value is none of its line's names. */
export function outside(st: MarketingIntakeChatState, field: string,
  v: string) {
  const q = marketingIntakeLine(st.service, field)!;
  return marketingListed(q, marketingSaidBare(v), v);
}

/** Outside the names again, after the client answered our asking. A bare
 * yes to a line we never named says nothing of it. */
export function listedAgain(st: MarketingIntakeChatState, field: string,
  v: string) {
  const x = marketingExchange(st, field);
  return x !== undefined && outside(st, field, v) !== undefined
    && (x.asked || !marketingConfirms(x.reply));
}

/** Our last message and the client's words since. */
export function lastSaid(st: MarketingIntakeChatState) {
  const x = latestExchange(st);
  const last = st.turns.map((t) => t.from).lastIndexOf("agent");
  return { question: st.turns[last]?.text ?? "(asked in the chat)",
    reply: x.said.join("\n") };
}

/** True where the line holds an answer that passed its guards and `v`,
 * which one refuses, would stand in its place. A taking back is theirs
 * to make; a consent is read on its own. */
export function weaker(st: MarketingIntakeChatState, field: string, v: string,
  own: string, facts: MarketingMustFacts) {
  const was = st.floor[field];
  const q = marketingIntakeLine(st.service, field)!;
  if (was?.said === undefined || was.value === v || q.answer === "consent"
    || !latestExchange(st).said.length
    || marketingRetracts(own || v)) return false;
  return !unmet(st, field, was.value, facts)
    && !outside(st, field, was.value)
    && !closeRefusal(st, field, was.value, was.value, true)
    // a question answers nothing
    && Boolean(/[?؟]/u.test(v) || unmet(st, field, v, facts)
      || outside(st, field, v) || closeRefusal(st, field, v, own));
}

export const openingOf = (was: { opening?: number | undefined } | undefined) =>
  was ? { opening: (was.opening ?? 0) + 1 } : {};

/** True where this value adds nothing to the line's open must: "we have
 * none" again while our team has it, or a value short of the must on a
 * line the team settled. */
export function answered(st: MarketingIntakeChatState,
  m: NonNullable<MarketingIntakeChatState["musts"]>[string] | undefined,
  field: string, v: string, facts: MarketingMustFacts) {
  if (!m || m.closed) return false;
  return m.ruling ? st.floor[field]?.said !== undefined
    && Boolean(unmet(st, field, v, facts))
    : Boolean(m.lack) && marketingPlainNone(field, v);
}

/** A must whose line now holds its thing, or lost what the team settled:
 * that opening is over. */
export function closeMusts(st: MarketingIntakeChatState,
  floor: MarketingIntakeChatState["floor"],
  musts: NonNullable<MarketingIntakeChatState["musts"]>,
  facts: MarketingMustFacts) {
  for (const [field, m] of Object.entries(musts)) {
    const at = floor[field];
    const q = marketingIntakeLine(st.service, field)!;
    // a needed licence is over on the reader's yes, not on words
    if (marketingLicenceNeeded(q, st.sector) && !m.ruling) continue;
    const met = at?.said !== undefined && !unmet(st, field, at.value, facts);
    if (!m.closed && (met || m.ruling && at?.said === undefined)) {
      musts[field] = { ...m, closed: true };
    }
  }
}

/** Their words on a held line since it was last decided, each once. */
export function alsoSaid(was: ToRead | undefined, now: ToRead): ToRead {
  if (!was) return now;
  const had = was.reply.split("\n");
  const fresh = now.reply.split("\n").filter((l) => !had.includes(l));
  return fresh.length === 0 ? was
    : { ...was, ...now, question: was.question,
      reply: [...had, ...fresh].join("\n") };
}
