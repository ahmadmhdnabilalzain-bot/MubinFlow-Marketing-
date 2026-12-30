// Before delivery: work below the quality reviewer's pass mark cannot
// be sent to a client. A document the reviewer returned, or one whose
// attached taste score sheet does not pass, goes back with the
// reviewer's points. Nothing here is a model's opinion: the sheet is
// scored by the engine's own rule and the verdict is the reviewer's.
import {
  marketingPointWords, type MarketingStoredDocument,
} from "@payroll/contract";
import { marketingTasteScore } from "@payroll/engine/marketing";

const REVIEWER = "quality-reviewer";

/** Why a document may not be sent, in words that carry the points; or
 * null when nothing below the pass mark is on file. */
export function marketingDeliveryBlock(d: MarketingStoredDocument):
string | null {
  const own = d.envelope.reviews.filter((r) => r.by === REVIEWER);
  const last = own[own.length - 1];
  if (last && last.verdict !== "agree") {
    const pts = (last.points ?? []).slice(0, 5)
      .map(marketingPointWords).join(" | ");
    return `below the quality reviewer's pass: it goes back with the `
      + `reviewer's points${pts ? `: ${pts}` : last.note
        ? `: ${last.note}` : ""}`;
  }
  const sheet = (d.body as { tasteSheet?: unknown } | null)?.tasteSheet;
  if (sheet === undefined) return null;
  const s = marketingTasteScore({ sheet });
  if (!s.ok) return `the taste score sheet is not valid: ${s.message}`;
  if (s.result.verdict === "pass") return null;
  const pts = s.result.problems.slice(0, 5).map((p) => p.message)
    .join(" | ");
  return `below the pass mark (${s.result.passMark}): the work goes `
    + `back with the reviewer's points: ${pts}`;
}
