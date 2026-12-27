// A person answers an agent's row from the team's screen, by the same road
// the account manager's answer takes. A team seat only; a press on a row
// that moved since it was shown does nothing.
import {
  marketingAnswerRow, marketingOk, marketingPressAnswer,
  marketingReasonUnfit,
  marketingRowButtons, marketingRowSeen, type MarketingRowPress,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type RowPress = { client: string; subject: string; press: string;
  words: string; seen: string;
  /** What the client reads; empty for the usual line. */
  forClient?: string };
export type Answered = "ok" | "refused" | "moved" | "no-words" | "unfit"
  | "failed";

export async function answerRow(seat: Seat, p: RowPress):
  Promise<Answered> {
  if (!isTeamSeat(seat)) return "refused";
  if (!p.words.trim()) return "no-words";
  const theirs = p.forClient?.trim() ?? "";
  // a word of ours never reaches a client
  if (theirs && marketingReasonUnfit(theirs)) return "unfit";
  try {
    const { ports } = await kit();
    const now = await ports.clock.now();
    if (!now.ok) return "failed";
    const said = { is: "failed" as Answered };
    const r = await ports.store.transaction(p.client, async (tx) => {
      const got = await tx.get(p.client, "alarm", `talk-held/${p.subject}`);
      if (!got.ok) { said.is = "refused"; return marketingOk({}); }
      const row = got.record;
      if (marketingRowSeen(row) !== p.seen) {
        said.is = "moved"; return marketingOk({});
      }
      const press = marketingRowButtons(row)
        .find((b) => b.press === p.press)?.press as MarketingRowPress;
      if (!press) { said.is = "refused"; return marketingOk({}); }
      const w = await marketingAnswerRow(tx, p.client, row, now.instant,
        row.escalatedAt ? "operations-manager" : "account-manager",
        marketingPressAnswer(press, p.words.trim(), theirs));
      said.is = w.ok ? "ok" : "refused";
      return w;
    });
    return r.ok || said.is !== "ok" ? said.is : "failed";
  } catch { return "failed"; }
}
