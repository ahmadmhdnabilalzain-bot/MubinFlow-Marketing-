// The one road an answer to a row takes, for an agent's tool and for a
// person on the team's page; and the answers a person may press.
import type { MarketingAlarm } from "@payroll/contract";
import { marketingDeclaredRow, marketingAnswerAlarm }
  from "./figures-learning";
import {
  marketingClosedByHand, marketingHeldByTwo, marketingRoundRow,
} from "./consent-row";
import { marketingRunRow } from "./orchestrator-keep";
import { marketingAlarmAnswered } from "./talks-alarm";
import { marketingTalkPeriod } from "./talks-s";
import { marketingReplyRow } from "./support-row";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingStoreOps,
} from "../ports";

type Tx = Parameters<typeof marketingAlarmAnswered>[0];
type Answer = Parameters<typeof marketingAnswerAlarm>[6];

/** Records the answer and moves the row's talk, in one transaction. */
export async function marketingAnswerRow(tx: Tx, client: string,
  row: MarketingAlarm, at: string,
  by: "account-manager" | "operations-manager", answer: Answer,
  period?: string): Promise<MarketingAnswer<
    { note?: string | undefined; refused?: string | undefined }, string>> {
  const w = await marketingAnswerAlarm(tx, client, row.kind, row.subject,
    at, by, answer);
  if (!w.ok && !w.noted) return marketingRefuse("already-decided", w.why);
  // words kept on the open row: committed, and the reason said
  if (!w.ok) return marketingOk({ refused: w.why, note: undefined });
  // a reply's row is answered by its declared field: no talk of its own
  const bad = by === "operations-manager" && !marketingReplyRow(row)
    ? await marketingAlarmAnswered(tx, row, answer.words, { now: at,
      period: period ?? await marketingTalkPeriod(tx as MarketingStoreOps,
        client, at) })
    : null;
  return bad ?? marketingOk({ note: w.note, refused: undefined });
}

export const MARKETING_ROW_PRESSES = ["goOn", "settled", "stop", "go-on",
  "remake", "words"] as const;
export type MarketingRowPress = typeof MARKETING_ROW_PRESSES[number];
/** Settling such a row tells the client: theirs may be a written line. */
export const marketingRowTells = (a: MarketingAlarm) =>
  /^(maker|unmade|held|sent back) /.test(a.subject);

export type MarketingRowButton = { press: MarketingRowPress;
  /** Pressing buys the piece once more. */
  paid: boolean };

const button = (press: MarketingRowPress, paid = false) => ({ press, paid });

/** The answers a person may press on this row; none where only words
 * answer it, or where its own button answers it. */
export function marketingRowButtons(a: MarketingAlarm):
  MarketingRowButton[] {
  const s = a.subject;
  if (a.kind !== "talk-held" || a.closedAt !== undefined) return [];
  // a website adjust round that is held
  if (marketingRoundRow(s)) {
    return [button("goOn", true), button("stop"), button("settled")];
  }
  if (marketingRunRow(s)) return [];
  if (s.startsWith("list ")) {
    const stopped = ["stop", "do-not-send"]
      .includes(a.answer?.reply?.do ?? "");
    return [button("goOn", true), ...stopped ? [] : [button("stop")]];
  }
  if (marketingHeldByTwo(s) || /^(held|sent back) /.test(s)) {
    return [button("goOn", true), button("settled")];
  }
  if (marketingDeclaredRow(s)) {
    return [...s.includes(" set-face/") ? [button("remake", true)] : [],
      button("go-on"), button("stop")];
  }
  if (marketingClosedByHand(s)) return [button("settled")];
  // a held talk kept elsewhere: the person's words are its way out
  return a.shelf === "client-words" ? [] : [button("words")];
}

/** The answer a press stands for, with the person's line. */
export function marketingPressAnswer(press: MarketingRowPress,
  words: string, forClient?: string): Answer {
  const said = { kind: press === "stop" ? "reason" as const
    : "action" as const, words, ...forClient ? { forClient } : {} };
  if (press === "goOn") return { ...said, goOn: true };
  if (press === "settled") return { ...said, settled: true };
  if (press === "words") return said;
  return { ...said, reply: { do: press } };
}

/** What a person saw when they pressed: a second press finds it moved. */
export const marketingRowSeen = (a: MarketingAlarm) => [a.closedAt ?? "",
  a.answer?.at ?? "", a.goOns ?? 0, a.askings?.length ?? 0,
  a.raisedAt, a.noted?.length ?? 0].join("|");

