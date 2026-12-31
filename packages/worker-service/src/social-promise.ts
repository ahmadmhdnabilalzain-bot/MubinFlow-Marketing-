// The social order's side of the promise (promise.ts): the notice the
// client gets when a change of choice moves a date, and the team's
// matter for a campaign idea a "never" client has not picked.
import { TEAM_QUEUE } from "@payroll/contract";
import { changeTeamRow, openTeamRow } from "@payroll/contract";
import { later } from "./answer-window";
import { movesDate, promisedHours, type Told } from "./promise";
import {
  answerOf, heardAt, lineFor, tell, type Ctx,
} from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import { pieceTurn } from "./social-turn";

const HOUR = 3_600_000;

const stamp = (ms: number): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", weekday: "long", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(ms)).replace(/,? (\d\d:\d\d)$/, " at $1");

/** When each waiting thing began to wait. */
function waiting(c: Ctx): string[] {
  const d = c.rec.direction;
  return [...c.rec.pieces.flatMap((p) => {
    const turn = pieceTurn(p);
    const since = turn === "client-script" ? p.scripting!.openedAt
      : turn === "client-piece" ? p.shownAt : undefined;
    return since ? [since] : [];
  }),
  ...(d && !d.chosen ? [d.shownAt] : [])];
}

/** Tells the client once when their new choice moves a date: nothing
 * waiting is approved before the earliest new one. */
export async function noteChange(c: Ctx) {
  if (c.unread) return;
  const now = answerOf(c);
  const was = c.rec.promise;
  if (!was) {
    c.rec.promise = { hours: now, n: 0 };
    return;
  }
  const since = waiting(c);
  const moved = movesDate(was.hours, now) && since.length > 0;
  c.rec.promise = { hours: now, n: was.n + (moved ? 1 : 0) };
  if (!moved) return;
  const from = since.map((s) => was.hours === null ? c.at : s).sort()[0]!;
  await tell(c, `window/${c.rec.promise.n}`, "stage", now === null
    ? lineFor(null, "window-changed")
    : socialLine("window-changed", {
      by: stamp(Date.parse(from) + now * HOUR) }));
}

/** The window to judge one waiting thing by, and where it starts; null
 * when silence may not approve it. `hours` is the client's choice as it
 * bears on this thing. */
export async function promised(c: Ctx, item: Told, since: string,
  hours: number | null = answerOf(c)):
  Promise<{ hours: number; since: string } | null> {
  if (c.unread) return null;
  const n = c.rec.promise?.n ?? 0;
  const sent = item.told === null && n > 0
    ? await heardAt(c, `window/${n}`) : null;
  const win = promisedHours(item, hours, sent);
  return win === null ? null
    : { hours: win, since: later(since, item.from ?? null) };
}

const IDEA_HOURS = 48;

/** A "never" client with no idea picked after two days is one matter
 * for the team; it is closed once they pick. */
export async function ideaWaiting(c: Ctx, hours: number) {
  if (c.unread || c.hours !== null || hours < IDEA_HOURS) return;
  const key = `${c.client}/${c.order}/idea-not-picked`;
  if (await c.e.records.get(TEAM_QUEUE, key)) return;
  await openTeamRow(c.e.records, key, { client: c.client,
    order: c.order, piece: "direction", seat: "account-manager",
    kind: "idea-not-picked", status: "open", at: c.at,
    reasons: ["the campaign idea is not picked after 48 hours and this "
      + "client's silence approves nothing: nothing is made until they "
      + "answer"],
    by: { kind: "system", id: "social-order" } });
}

export async function ideaPicked(c: Ctx) {
  const key = `${c.client}/${c.order}/idea-not-picked`;
  await changeTeamRow(c.e.records, key, { status: "closed" });
}
