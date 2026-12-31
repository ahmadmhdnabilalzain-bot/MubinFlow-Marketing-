// The script step of the social order (LEDGER 4xa): on payment the
// month plan is made at once, with the script of every video. The
// client approves or edits each script. A script not answered within
// the client's window counts as approved (48 hours is 2 UAE working
// days, 72 is 3; never for "never" or a regulated trade), and the
// client is told so when the window opens and when it closes. An
// edited script goes through the writer's own checks before it is
// approved, and no unchecked client text reaches a prompt. A video is
// made only from its approved
// script, never before. Statics and carousels have no script step.
import { openTeamRow } from "@payroll/contract";
import { reminded } from "./silence-nudge";
import { later } from "./answer-window";
import { promised } from "./social-promise";
import { plainProblems } from "./client-messages";
import { hoursSince } from "./social-order-rules";
import { ALERT_HOURS, MAKE_HOURS } from "./social-window";
import { runSlot } from "./jobs";
import { formOf, gulfDay, gulfInstant, HOUR } from "./social-calendar";
import {
  heardAt, keepStory, save, slots, tell, type Ctx,
} from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import { notWhole } from "./social-whole";
import { checked, checkOver } from "./social-script-check";
import { heldAnswered, raiseHeld } from "./social-order-held";
import type {
  ClientAct, PieceState, SocialPiece,
} from "./social-order-types";
import { refused, unanswered } from "./search-quiet";
import { addWorkingDays } from "./social-work-days";

/** The default window on a script, in UAE working days (48 hours). */
export const SCRIPT_DAYS = 2;
/** The working days a window of hours is on a script. */
const daysOf = (hours: number | null): number =>
  hours === null ? SCRIPT_DAYS : Math.ceil(hours / 24);
/** The client's own review of a finished video, in working days. */
export const REVIEW_DAYS = 1;

const stamp = (iso: string): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", weekday: "long", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(iso)).replace(/,? (\d\d:\d\d)$/, " at $1");

/** The instant `n` working days after `at`, at the same Gulf clock
 * time: a window opened on Monday at 10:00 closes on Wednesday at
 * 10:00 when `n` is 2. */
export function afterWorkingDays(at: string, n: number): string {
  const clock = new Date(Date.parse(at) + 4 * HOUR).toISOString()
    .slice(11, 16);
  return gulfInstant(addWorkingDays(gulfDay(at), n), clock);
}

/** The window of a month's scripts, opened at `at`: its deadline and
 * the earliest day a video may be published, which is the deadline,
 * then its making (24 hours), then one working day of client review. */
export function scriptWindow(at: string, hours: number | null = 48):
  { openedAt: string; deadline: string; videoFrom: string } {
  const deadline = afterWorkingDays(at, daysOf(hours));
  const made = new Date(Date.parse(deadline) + MAKE_HOURS * HOUR)
    .toISOString();
  return { openedAt: at, deadline,
    videoFrom: addWorkingDays(gulfDay(made), REVIEW_DAYS) };
}

/** Whether the piece is a video, which has a script step. */
export const isVideo = (p: SocialPiece): boolean =>
  ["motion", "cinematic"].includes(formOf(p));

/** The pieces of a plan that wait on a script. */
export const scripted = (set: readonly SocialPiece[]): SocialPiece[] =>
  set.filter((p) => isVideo(p) && p.script !== undefined);

/** What a planned piece carries into the record: a video with a
 * script waits for it (`check: "script"`), the rest are checked now. */
export function planned(p: SocialPiece, at: string, deadline: string):
  Pick<PieceState, "check" | "scripting"> {
  return isVideo(p) && p.script
    ? { check: "script", scripting: { text: { ...p.script },
      status: "open", openedAt: at, deadline, edits: 0 } }
    : { check: "todo" };
}

const open = (c: Ctx) => c.rec.pieces.filter((p) =>
  p.scripting?.status === "open");

/** Silence may approve a script: not a regulated client, not "never",
 * and the setting was read. */
const bySilence = (c: Ctx) => !c.regulated && c.hours !== null;

/** The client is told once, in plain words, when the window opens. */
export async function announceScripts(c: Ctx) {
  const w = c.rec.scripts;
  const n = open(c).length;
  if (!w || n === 0 || c.unread) return;
  // where silence approves nothing, the message never says it does
  if (!bySilence(c)) {
    for (const p of open(c)) {
      await tellScript(c, p);
      p.scripting!.told = null;
    }
    return;
  }
  // queued late, the window is counted from now and says so; queued
  // once, so a slow sender never moves the date again
  const by = later(afterWorkingDays(c.at, daysOf(c.hours)), w.deadline);
  if (await tell(c, "scripts/open", "stage", socialLine("scripts-open",
    { count: n, by: stamp(by) }), `/client/month/${c.order}`)) {
    w.deadline = by;
    for (const p of open(c)) p.scripting!.told = c.hours;
  }
}

function approve(c: Ctx, p: PieceState,
  by: "client" | "edited" | "silence") {
  const s = p.scripting!;
  s.status = "approved"; s.by = by; s.approvedAt = c.at;
  delete s.returned;
}

/** The one-at-a-time owner is told a script is ready to approve. */
export async function tellScript(c: Ctx, p: PieceState) {
  const n = p.scripting?.edits ?? 0;
  if (await tell(c, `${p.id}/script-ready${n > 0 ? `-${n}` : ""}`, "stage",
    socialLine("script-ready", slots(p)), `/client/month/${c.order}`)
    && p.scripting) p.scripting.told = bySilence(c) ? c.hours : null;
}

/** An edit that failed the checks is returned in words and not used.
 * The checks' own words may name a rule or a tool: only plain words
 * reach the client, in the record and in the message. */
async function returnEdit(c: Ctx, p: PieceState, act: string,
  reasons: string[]) {
  const s = p.scripting!;
  const generic = "it did not pass our checks on wording and on "
    + "the plan";
  s.returned = [...new Set(reasons.map((x) =>
    plainProblems(x).length > 0 ? generic : x))];
  const say = (why: string) => tell(c, `${p.id}/script-returned/${act}`,
    "stage", socialLine("script-returned", { ...slots(p), why }));
  await say(s.returned.join("; ")).catch(() => {
    s.returned = [generic];
    return say(generic);
  });
}

/** A comment (not a full edited script) on a script still open: the
 * writer revises it, and it waits for the owner again. Null when the
 * piece has no open script; false while the check waits. */
export async function takeScriptComment(c: Ctx,
  a: ClientAct & { kind: "comment" }): Promise<boolean | null> {
  const p = c.rec.pieces.find((x) => x.id === a.piece);
  const s = p?.scripting;
  if (!p || s?.status !== "open") return null;
  const r = await checked(c, p, a.text);
  if (r === null) {
    await save(c);
    return false;
  }
  if (r.ok) {
    s.text = r.script; s.edits += 1; delete s.returned;
    s.worded = c.at;
    p.request = a.text;
    await tellScript(c, p);
  } else await returnEdit(c, p, a.id, r.reasons);
  await save(c);
  return true;
}

/** The client's act on a script: approve it, or edit it. An edit is
 * checked by the writer's own checks first; one that fails is returned
 * in words and not used, and one that cannot be checked is not used. */
export async function takeScriptAct(c: Ctx, a: ClientAct) {
  const p = c.rec.pieces.find((x) => x.id === a.piece);
  const s = p?.scripting;
  if (!p || !s) return true;
  if (s.status !== "open") {
    await checkOver(c, p);
    await tell(c, `${p.id}/script-settled/${a.id}`, "stage",
      socialLine("script-settled", slots(p)));
  } else if (a.kind === "script-approve") {
    // a yes given before these words were shown is no yes to them
    if (s.worded && a.at < s.worded) return true;
    await checkOver(c, p);
    approve(c, p, "client");
    await tell(c, `${p.id}/script-approved`, "stage",
      socialLine("script-approved", slots(p)));
  } else if (a.kind === "script-edit") {
    const waited = s.quiet !== undefined;
    const r = await checked(c, p, a.text);
    if (r === null) {
      await save(c);
      return false;
    }
    if (r.ok && waited) {
      // words that waited are shown again before anything is made
      s.text = r.script; s.edits += 1; delete s.returned;
      s.worded = c.at;
      await tellScript(c, p);
    } else if (r.ok) {
      s.text = r.script; s.edits += 1; approve(c, p, "edited");
      await tell(c, `${p.id}/script-approved`, "stage",
        socialLine("script-approved", slots(p)));
    } else await returnEdit(c, p, a.id, r.reasons);
  }
  await save(c);
  return true;
}

/** A regulated client's script waits for their own word: a day after
 * the month's deadline it is asked for once more. */
async function askAgain(c: Ctx, left: PieceState[]) {
  for (const p of left.filter((x) => hoursSince(x.scripting!.openedAt,
    c.at) >= 24)) {
    await tell(c, `${p.id}/script-reminder`, "reminder",
      socialLine("script-ready", slots(p)), `/client/month/${c.order}`);
  }
}

/** When silence approves this script, or null when the client was not
 * told of its latest words yet: then they are told now. */
async function closesAt(c: Ctx, p: PieceState): Promise<string | null> {
  const s = p.scripting!;
  const key = s.edits > 0 ? `${p.id}/script-ready-${s.edits}`
    : "scripts/open";
  const told = await heardAt(c, key);
  if (told !== null) {
    const held = await promised(c, s, later(s.openedAt, told), c.hours);
    if (!held) return null;
    const end = afterWorkingDays(held.since, daysOf(held.hours));
    // sent late: the screen and the month follow the real closing time
    if (s.edits === 0) {
      c.rec.scripts!.deadline = later(c.rec.scripts!.deadline, end);
    }
    return end;
  }
  if (s.edits > 0) await tellScript(c, p);
  else await announceScripts(c);
  return null;
}

/** Past its window a script still open counts as approved as written,
 * and the client is told so; never for a regulated client or "never". */
export async function watchScripts(c: Ctx) {
  const w = c.rec.scripts;
  if (!w || w.closedTold || c.unread) return;
  const past = Date.parse(c.at) >= Date.parse(w.deadline);
  if (!bySilence(c)) {
    for (const p of open(c)) await tellScript(c, p);
    if (past) await askAgain(c, open(c));
    return;
  }
  let approved = 0;
  for (const p of open(c).filter((x) => !x.scripting!.quiet)) {
    const end = await closesAt(c, p);
    // the reminder goes in the last day, and silence waits for it
    if (end === null || !await reminded(c.e, c.client, { now: c.at,
      base: `social/${c.order}/${p.id}/script/${p.scripting!.edits}`,
      scope: `social/${c.order}`, end: Date.parse(end) })
      || Date.parse(c.at) < Date.parse(end)) continue;
    approve(c, p, "silence");
    approved += 1;
  }
  if (past && open(c).length === 0) w.closedTold = c.at;
  if (approved > 0) {
    const n = w.batches ?? 0;
    w.batches = n + 1;
    await tell(c, `scripts/closed${n > 0 ? `-${n + 1}` : ""}`, "stage",
      socialLine("scripts-closed", { count: approved }));
  }
  if (approved > 0 || w.closedTold) await save(c);
}

/** The owner is alerted once, by the same path as for statics (the
 * senior queue), when a video whose script was approved is still not
 * made 18 hours after the approval. */
export async function watchVideos(c: Ctx) {
  for (const p of c.rec.pieces) {
    const s = p.scripting;
    if (!s || s.status !== "approved" || s.alerted || p.check === "passed"
      || !s.approvedAt || (Date.parse(c.at) - Date.parse(s.approvedAt))
        / HOUR < ALERT_HOURS) continue;
    s.alerted = c.at;
    await openTeamRow(c.e.records,
      `${c.client}/${c.order}/${p.id}/video-late`, { client: c.client,
        order: c.order, piece: p.id, seat: "account-manager",
        kind: "video-late", status: "open", at: c.at,
        reasons: [`the video ${p.id} is not made ${ALERT_HOURS} hours `
          + `after its script was approved (${s.approvedAt})`],
        by: { kind: "system", id: "social-order" } });
    await save(c);
  }
}

/** A change of a made video's words or scenes: nothing is rendered; the
 * new script waits for the client, and the video is made from it. */
export async function reopenScript(c: Ctx, p: PieceState,
  text: { en: string; ar: string }) {
  p.scripting = { text, status: "open", openedAt: c.at, deadline: c.at,
    edits: (p.scripting?.edits ?? 0) + 1 };
  Object.assign(p, { status: "held", check: "script", script: text,
    revised: p.revised + 1 });
  await tellScript(c, p);
}

type Made = (c: Ctx, p: PieceState) => Promise<void>;

/** Throws of a video's make before its piece is held as any other. */
const MOST_THROWS = 3;

/** The maker's video. One that keeps throwing comes back as a film with
 * its error: held with the same row and go on as any missing part. */
async function filmed(c: Ctx, p: PieceState) {
  const s = p.scripting!;
  try {
    const m = await c.p.makeVideo!(c.client, c.order,
      { ...p, script: s.text }, s.text);
    delete s.failed;
    delete s.throws;
    delete p.reasons;
    return m;
  } catch (e) {
    s.failed = c.at;
    // nothing stops silently: why it is not made stays on the piece
    p.reasons = [String((e as Error).message)];
    await save(c);
    // no answer, a refused key or a hold is no throw of the maker:
    // it is asked again on the clock for as long as the order is open
    if (unanswered(e) || refused(e)) throw e;
    s.throws = (s.throws ?? 0) + 1;
    if (s.throws < MOST_THROWS) throw e;
    return { ...p, standIn: false,
      film: { error: String((e as Error).message) } };
  }
}

/** Makes each video whose script is approved, once, in groups of four;
 * a video with its script still open is not touched. `after` takes a
 * made video on to the senior seat's check. */
export async function makeApproved(c: Ctx, after: Made) {
  if (!c.p.makeVideo) return;
  const todo = c.rec.pieces.filter((p) => p.scripting?.status
    === "approved" && !p.scripting.made);
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.all(todo.slice(i, i + 4).map(async (p) => {
      // held on a send: the row's answer first, then it is made
      if (p.talkHeld?.some((h) => h.matter.startsWith("paid:"))
        && !await heldAnswered(c, p, () => save(c))) return;
      const ran = await runSlot(c.e, c.row, c.client, `${c.order}:video`,
        `social-order:${c.order}:video:${p.id}:${p.scripting!.edits}`
          + `:${p.scripting!.resumed ?? 0}`, c.at,
        c.zone, async () => {
          const s = p.scripting!;
          const m = await filmed(c, p);
          if ("held" in m) {
            // held on our side: nothing waits for the client's word
            s.failed = c.at;
            await raiseHeld(c, p, m.held);
            await save(c);
            return { ok: false, code: "held", held: m.held,
              message: m.held[0]!.why };
          }
          Object.assign(p, { files: m.files, standIn: m.standIn,
            ...(m.film ? { film: m.film } : {}),
            ...(m.design ? { design: m.design } : {}),
            check: "todo" });
          s.made = true;
          // a film refused for unprepared parts is held with the parts
          // named (carry): no seat judges it and no writer is asked again
          if (!p.film?.unprepared && !notWhole(p)) keepStory(c.rec, p);
          await save(c);
          await after(c, p);
          // never done while the piece it made lacks its film
          return p.status === "held" && notWhole(p) ? { ok: false,
            code: "held", message: `${p.id}: ${notWhole(p)}`, held: [] }
            : { ok: true };
        });
      if (ran) c.out.push(ran);
    }));
  }
}
