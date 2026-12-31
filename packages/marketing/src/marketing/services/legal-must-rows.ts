// A must a chat could not close (5dq): one row for our team, before
// payment, with their words and our question. "We have none" to the
// licence goes at once, and the client is told what is waited for.
import { marketingPeriodFrom, marketingPeriodKey,
  type MarketingIntakeChatState, type MarketingTask }
  from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStore }
  from "../ports";
import { marketingAskRowKey } from "./asked-row";
import { marketingKeyedId } from "./common";
import { MARKETING_PENDING } from "./intake-guards";
import { marketingIntakeLine, marketingLinesMissing }
  from "./intake-lines";
import { marketingPromised } from "./intake-words";

// a bare no is not here: it may only be turning the question down
const NO_LICENCE = [/^(none|nothing|nil)\b/,
  /^(no,? )?(we )?(have (none|no )|do not have|don't have|haven't )/,
  /^no (trade )?licen[cs]e\b/,
  /^(لا يوجد|لا توجد|ما عند|ليس لدي|لا نملك|ما في)/u];

/** A plain "we have none" to the licence: not one still coming. It is
 * an answer and not the thing, so our team has it at once. */
export const marketingPlainNone = (field: string, value: string) => {
  const v = value.normalize("NFC").trim().toLowerCase();
  return field === "licence" && !/\p{Nd}/u.test(v)
    && !MARKETING_PENDING.test(v) && !marketingPromised(v)
    && NO_LICENCE.some((p) => p.test(v));
};

/** One row for each order, line and opening of the line. */
export const marketingLegalRowId = (client: string, order: string,
  line: string, opening = 0) =>
  marketingKeyedId("legal-lack", client, order, line, String(opening));

/** Their words, whole or not at all (4za). */
const quoted = (value: string) => value.length <= 600
  ? JSON.stringify(value) : "(too long for this row: read the chat)";

const rowOf = (client: string, id: string, at: string, todo: string,
  job: string | undefined): MarketingTask => ({ id, client,
  ...(job === undefined ? {} : { jobNumber: job }),
  agent: "account-manager", artifact: "escalation", step: "start",
  version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
  period: marketingPeriodKey(marketingPeriodFrom(at.slice(0, 10), 30)!),
  state: "waiting-for-person", createdAt: at, todo });

/** What a client who has no licence is told, once, in their language. */
const WAITED = {
  en: "We still need your trade licence before payment. Our account "
    + "manager has your answer, and nothing is charged.",
  ar: "ما زلنا نحتاج رخصتك التجارية قبل الدفع. مدير حسابك استلم ردك، "
    + "ولن يُخصم أي مبلغ.",
};

/** The chat with the client told of each must that waits on our team
 * and was not yet said. The line goes before our own last message, so
 * that message's question stays last. */
export function marketingWaitTold(st: MarketingIntakeChatState):
  MarketingIntakeChatState {
  const due = Object.entries(st.musts ?? {})
    .filter(([, m]) => m.lack && !m.told && !m.closed);
  if (due.length === 0) return st;
  const at = st.turns.at(-1)?.at ?? new Date(0).toISOString();
  const lines = due.map(([, m]) => ({ from: "agent" as const, at,
    text: WAITED[/\p{Script=Arabic}/u.test(m.words) ? "ar" : "en"] }));
  const cut = st.turns.at(-1)?.from === "agent"
    ? st.turns.length - 1 : st.turns.length;
  return { ...st, musts: { ...st.musts, ...Object.fromEntries(due
    .map(([line, m]) => [line, { ...m, told: true as const }])) },
  turns: [...st.turns.slice(0, cut), ...lines, ...st.turns.slice(cut)] };
}

export const marketingMustConsent = (st: MarketingIntakeChatState,
  line: string) =>
  marketingIntakeLine(st.service, line)?.answer === "consent";

/** What the row asks of the account manager. */
const asked = (st: MarketingIntakeChatState, line: string) =>
  marketingMustConsent(st, line)
    ? " Talk to the client: only their own yes closes this line."
    : ' Answer "settled: <the value or file it stands on>" or "not '
      + 'settled": anything else leaves the line open.';

/** One row for each must a chat could not close, with their words and
 * our question; done once they give the thing. */
export async function marketingMustRows(store: MarketingStore,
  st: MarketingIntakeChatState, at: string): Promise<boolean> {
  const { client, order } = st;
  for (const [line, m] of Object.entries(st.musts ?? {})) {
    if (m.ruling) continue;
    const given = st.floor[line] !== undefined
      && !marketingLinesMissing(st).includes(line);
    const r = await store.transaction(client, async (tx) => {
      const id = marketingLegalRowId(client, order, line,
        m.opening);
      const was = await tx.get(client, "task", id);
      if (!was.ok && was.code !== "not-found") {
        return marketingRefuse("store-failed", was.message);
      }
      if (was.ok) {
        return !given || was.record.state !== "waiting-for-person" ? was
          : tx.replace(client, "task", { ...was.record,
            state: "done" as const }, was.version);
      }
      if (given || m.closed) return marketingOk({});
      const jobs = await tx.list(client, "job", (j) => j.order === order);
      if (!jobs.ok) return marketingRefuse("store-failed", jobs.message);
      const row = rowOf(client, id, at,
        `Legal must missing (order ${order}): the client's ${line} is `
        + `not in hand. We asked ${quoted(m.question)} Their words: `
        + quoted(m.words) + asked(st, line),
      jobs.records[0]?.record.number);
      return tx.create(client, "task", row);
    });
    if (!r.ok) return false;
  }
  return true;
}
