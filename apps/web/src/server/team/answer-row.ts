// A person answers an agent's row from the team's screen, by the same road
// the account manager's answer takes. A team seat only; a press on a row
// that moved since it was shown does nothing.
import {
  marketingAnswerRow, marketingNoteAlarm, marketingOk,
  marketingPressAnswer, marketingReasonUnfit,
  marketingRowButtons, marketingRowSeen, type MarketingRowPress,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type RowPress = { client: string; subject: string; press: string;
  words: string; seen: string;
  /** What the client reads; empty for the usual line. */
  forClient?: string;
  /** A "new date" row: `YYYY-MM-DDTHH:mm`, Gulf time. */
  date?: string;
  /** The Arabic of the person's own reply. */
  arabic?: string;
  /** The row's round as it was shown. */
  round?: number };
export type Answered = { is: "ok" | "noted" | "refused" | "moved"
  | "no-words" | "no-date" | "no-arabic"
  | "unfit" | "failed";
  /** The tool's own reason for a refusal. */
  why?: string };

export async function answerRow(seat: Seat, p: RowPress):
  Promise<Answered> {
  if (!isTeamSeat(seat)) return { is: "refused" };
  if (!p.words.trim()) return { is: "no-words" };
  if (p.press === "date" && !p.date) return { is: "no-date" };
  const theirs = p.forClient?.trim() ?? "";
  // a word of ours never reaches a client
  if (theirs && marketingReasonUnfit(theirs)) return { is: "unfit" };
  try {
    const { ports } = await kit();
    const now = await ports.clock.now();
    if (!now.ok) return { is: "failed" };
    const said: Answered = { is: "failed" };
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
      // an own reply to a support entry goes out in both languages
      const both = press === "own-reply" && row.shelf !== "chat";
      const arabic = p.arabic?.trim() ?? "";
      if (both && !arabic) { said.is = "no-arabic"; return marketingOk({}); }
      const line = both ? `${p.words.trim()}\nArabic: ${arabic}`
        : p.words.trim();
      const by = row.escalatedAt ? "operations-manager" as const
        : "account-manager" as const;
      const w = await marketingAnswerRow(tx, p.client, row, now.instant, by,
        marketingPressAnswer(press, { words: line,
          print: row.draft?.print,
          forClient: theirs, round: p.round,
          date: p.date ? `${p.date}:00+04:00` : undefined }));
      if (w.ok && !w.refused) { said.is = "ok"; return w; }
      said.why = w.ok ? w.refused! : w.message;
      said.is = "refused";
      // a note survives a refusal: the person's words stay on the row
      const kept = w.ok ? w : await marketingNoteAlarm(tx, p.client,
        row.kind, row.subject, now.instant, by, p.words.trim());
      if (press === "words" && (kept.ok || "noted" in kept)) {
        said.is = "noted";
      }
      return marketingOk({});
    });
    return r.ok ? said : { is: "failed" };
  } catch { return { is: "failed" }; }
}
