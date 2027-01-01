// A piece whose asked change was ended is never approved by silence: the
// client is reminded, then our team is told, until the client says yes.
import { TEAM_QUEUE } from "@payroll/contract";
import { changeTeamRow, openTeamRow } from "@payroll/contract";
import { MARKETING_REMINDER_HOURS } from "@payroll/engine/marketing";
import { lineFor, slots, tell, type Ctx } from "./social-order-ctx";
import { hoursSince, reminderDue } from "./social-order-rules";
import type { PieceState } from "./social-order-types";

const waitsKey = (c: Ctx, p: PieceState) =>
  `${c.client}/${c.order}/${p.id}/waits-yes`;

/** A piece whose change was ended waits for the client's yes: the usual
 * reminder, then a row for the account manager, so it never just sits. */
export async function waitForYes(c: Ctx, p: PieceState) {
  if (!p.shownAt) return;
  if (reminderDue(p, c.at)) {
    p.reminded = true;
    await tell(c, `${p.id}/reminder-yes/${p.asked ?? ""}`, "reminder",
      lineFor(null, "reminder", slots(p)));
    return;
  }
  if (!p.reminded || hoursSince(p.shownAt, c.at)
    < 2 * MARKETING_REMINDER_HOURS) return;
  if (await c.e.records.get(TEAM_QUEUE, waitsKey(c, p))) return;
  await openTeamRow(c.e.records, waitsKey(c, p), {
    client: c.client, order: c.order, piece: p.id, seat: "account-manager",
    kind: "waits-for-yes", status: "open", at: c.at,
    reasons: ["we did not make the change; the client has not approved "
      + "it: ask them"], by: { kind: "system", id: "social-order" } });
}

/** The client's yes ends that row. */
export async function yesGiven(c: Ctx, p: PieceState) {
  await changeTeamRow(c.e.records, waitsKey(c, p),
    { status: "released", releasedAt: c.at });
}
