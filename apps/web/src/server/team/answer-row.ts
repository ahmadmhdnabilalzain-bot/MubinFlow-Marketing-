// A person answers an agent's row from the team's screen, by the same road
// the account manager's answer takes. A team seat only; a press on a row
// that moved since it was shown does nothing.
import {
  marketingAnswerRow, marketingAnswerUnsaid, marketingCauseStands,
  marketingNoteAlarm, marketingOk,
  marketingPressAnswer, marketingReasonUnfit,
  marketingRowButtons, marketingRowSeen, type MarketingRowPress,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type RowPress = { client: string; subject: string; press: string;
  /** `<kind>/<subject>`, where the row is not a held one. */
  key?: string;
  words: string; seen: string;
  /** What the client reads; empty for the usual line. */
  forClient?: string;
  /** A "new date" row: `YYYY-MM-DDTHH:mm`, Gulf time. */
  date?: string;
  /** The daily figure of a budget's "done". */
  dailyAed?: string;
  /** The Arabic of the person's own reply. */
  arabic?: string;
  /** The row's round as it was shown. */
  round?: number };
export type Answered = { is: "ok" | "noted" | "refused" | "moved"
  | "no-words" | "no-date" | "no-arabic"
  | "no-figure"
  | "unfit" | "failed";
  /** The tool's own reason for a refusal. */
  why?: string };

export async function answerRow(seat: Seat, p: RowPress):
  Promise<Answered> {
  if (!isTeamSeat(seat)) return { is: "refused" };
  // a yes to the draft needs no words of its own
  const typed = p.words.trim()
    || (p.press === "send-draft" ? "Sent as the draft is." : "");
  if (!typed) return { is: "no-words" };
  const theirs = p.forClient?.trim() ?? "";
  // a word of ours never reaches a client
  if (theirs && marketingReasonUnfit(theirs)) return { is: "unfit" };
  // words that say nothing do nothing, whatever the press: they stay
  // typed in the form
  const unsaid = [typed, p.arabic?.trim(), theirs]
    .map((w) => w ? marketingAnswerUnsaid(w) : undefined).find(Boolean);
  if (unsaid) return { is: "refused", why: unsaid };
  try {
    const { ports } = await kit();
    const now = await ports.clock.now();
    if (!now.ok) return { is: "failed" };
    const said: Answered = { is: "failed" };
    const r = await ports.store.transaction(p.client, async (tx) => {
      const got = await tx.get(p.client, "alarm", p.key
        ?? `talk-held/${p.subject}`);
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
      // nothing is done with a field missing, and the words stay
      const missing = press === "date" && !p.date ? "no-date"
        : both && !p.arabic?.trim() ? "no-arabic"
          : press === "done" && !p.dailyAed?.trim() ? "no-figure" : null;
      if (missing) {
        said.is = missing;
        await marketingNoteAlarm(tx, p.client, row.kind, row.subject,
          now.instant, "account-manager", typed);
        return marketingOk({});
      }
      const arabic = p.arabic?.trim() ?? "";
      const line = both ? `${typed}\nArabic: ${arabic}`
        : typed;
      if (press === "dealt") {
        const why = await marketingCauseStands(tx, row, now.instant);
        if (why === null) {
          const w = await tx.replace(p.client, "alarm", { ...row,
            closedAt: now.instant, closedWhy: "dealt with and checked",
            answer: { by: "account-manager", at: now.instant,
              kind: "action", words: typed } }, got.version);
          said.is = w.ok ? "ok" : "failed";
          return marketingOk({});
        }
        said.is = "refused";
        said.why = `It still stands: ${why}.`;
        await marketingNoteAlarm(tx, p.client, row.kind, row.subject,
          now.instant, "account-manager", typed);
        return marketingOk({});
      }
      const by = row.escalatedAt ? "operations-manager" as const
        : "account-manager" as const;
      const w = await marketingAnswerRow(tx, p.client, row, now.instant, by,
        marketingPressAnswer(press, { words: line,
          print: row.draft?.print, dailyAed: Number(p.dailyAed),
          forClient: theirs, round: p.round,
          date: p.date ? `${p.date}:00+04:00` : undefined }));
      if (w.ok && !w.refused) { said.is = "ok"; return w; }
      said.why = w.ok ? w.refused! : w.message;
      said.is = "refused";
      // a note survives a refusal: the person's words stay on the row
      const kept = w.ok ? w : await marketingNoteAlarm(tx, p.client,
        row.kind, row.subject, now.instant, by, typed);
      if (press === "words" && (kept.ok || "noted" in kept)) {
        said.is = "noted";
      }
      return marketingOk({});
    });
    return r.ok ? said : { is: "failed" };
  } catch { return { is: "failed" }; }
}
