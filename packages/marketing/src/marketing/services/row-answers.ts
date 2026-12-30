// The one road an answer to a row takes, for an agent's tool and for a
// person on the team's page.
import type { MarketingAlarm } from "@payroll/contract";
import { marketingAnswerAlarm }
  from "./figures-learning";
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
