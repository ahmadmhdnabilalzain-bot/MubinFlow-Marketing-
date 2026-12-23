// The script step of the social order (LEDGER 4xa): on payment the
// month plan is made at once, with the script of every video. The
// client approves or edits each script; a script not answered within
// 2 UAE working days counts as approved, and the client is told so when
// the window opens and when it closes. An edited script goes through
// the writer's own checks before it is approved, and no unchecked
// client text reaches a prompt. A video is made only from its approved
// script, never before. Statics and carousels have no script step.
import { plainProblems } from "./client-messages";
import { hoursSince } from "./social-order-rules";
import { ALERT_HOURS, MAKE_HOURS } from "./social-window";
import { runSlot } from "./jobs";
import { formOf, gulfDay, gulfInstant, HOUR } from "./social-calendar";
import {
  keepStory, save, slots, tell, type Ctx,
} from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
import type {
  Caption, ClientAct, PieceState, SocialPiece,
} from "./social-order-types";
import { addWorkingDays } from "./social-work-days";

/** The client's window on a script, in UAE working days. */
export const SCRIPT_DAYS = 2;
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
export function scriptWindow(at: string): { openedAt: string;
  deadline: string; videoFrom: string } {
  const deadline = afterWorkingDays(at, SCRIPT_DAYS);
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
  set.filter((p) => p.script !== undefined);

/** What a planned piece carries into the record: a video with a
 * script waits for it (`check: "script"`), the rest are checked now. */
export function planned(p: SocialPiece, at: string, deadline: string):
  Pick<PieceState,
  "check" | "scripting" | "reasons" | "checkedAt" | "misses"> {
  // a blocked piece is filed for our team by the check, once
  if (p.blocked) return { check: "returned", reasons: [...p.blocked],
    checkedAt: at, ...(p.noFile ? { misses: 1 } : {}) };
  return p.script
    ? { check: "script", scripting: { text: { ...p.script },
      status: "open", openedAt: at, deadline, edits: 0 } }
    : { check: "todo" };
}

const open = (c: Ctx) => c.rec.pieces.filter((p) =>
  p.scripting?.status === "open");

/** The client is told once, in plain words, when the window opens. */
export async function announceScripts(c: Ctx) {
  const w = c.rec.scripts;
  const n = open(c).length;
  if (!w || n === 0) return;
  // a regulated client's silence approves nothing, so never says so
  if (c.regulated) {
    for (const p of open(c)) await tellScript(c, p);
    return;
  }
  await tell(c, "scripts/open", "stage", socialLine("scripts-open",
    { count: n, by: stamp(w.deadline) }), `/client/month/${c.order}`);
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
  await tell(c, `${p.id}/script-ready${n > 0 ? `-${n}` : ""}`, "stage",
    socialLine(isVideo(p) ? "script-ready" : "words-ready", slots(p)),
    `/client/month/${c.order}`);
}

/** The writer's checks on the client's words; never throws. `edit`: the
 * client typed the whole script, so it must stand as typed. */
async function checked(c: Ctx, p: PieceState, text: string, edit = false) {
  const unrun = { ok: false as const,
    reasons: ["the writer's checks could not be run"] };
  return (c.p.checkScript?.(c.client, c.order, p, text, edit)
    ?? Promise.resolve(unrun)).catch(() => unrun);
}

/** The record keeps the words as they are kept now: what is delivered
 * and what our seat judges are the words the client read. */
export function takeWords(p: PieceState, w: { caption?: Caption;
  hashtags?: string[]; hook?: Caption }) {
  if (w.caption && Object.keys(w.caption).length) p.caption = w.caption;
  if (w.hashtags) p.hashtags = w.hashtags;
  if (w.hook) p.hook = w.hook;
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
 * writer revises it, and it waits for the owner again. False when the
 * piece has no open script. */
export async function takeScriptComment(c: Ctx,
  a: ClientAct & { kind: "comment" }): Promise<boolean> {
  const p = c.rec.pieces.find((x) => x.id === a.piece);
  const s = p?.scripting;
  if (!p || s?.status !== "open") return false;
  const r = await checked(c, p, a.text);
  if (r.ok) {
    s.text = r.script; s.edits += 1; delete s.returned;
    takeWords(p, r);
    p.script = r.script;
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
  if (!p || !s) return;
  const read = "edits" in a ? a.edits ?? 0 : 0;
  if (s.status === "open" && read !== s.edits) {
    // an old screen: nobody has read the words as they stand
    await tell(c, `${p.id}/script-old/${a.id}`, "stage",
      socialLine("script-old", slots(p)), `/client/month/${c.order}`);
  } else if (s.status !== "open") {
    await tell(c, `${p.id}/script-settled/${a.id}`, "stage",
      socialLine("script-settled", slots(p)));
  } else if (a.kind === "script-approve") {
    approve(c, p, "client");
    await tell(c, `${p.id}/script-approved`, "stage",
      socialLine("script-approved", slots(p)));
  } else if (a.kind === "script-edit") {
    const r = await checked(c, p, a.text, true);
    if (r.ok) {
      s.text = r.script; s.edits += 1; approve(c, p, "edited");
      takeWords(p, r);
      p.script = r.script;
      await tell(c, `${p.id}/script-approved`, "stage",
        socialLine("script-approved", slots(p)));
    } else await returnEdit(c, p, a.id, r.reasons);
  }
  await save(c);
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

/** At the deadline every script still open counts as approved as
 * written, and the client is told so; never for a regulated client. */
export async function watchScripts(c: Ctx) {
  const w = c.rec.scripts;
  if (!w || w.closedTold || Date.parse(c.at) < Date.parse(w.deadline)) {
    return;
  }
  const left = open(c);
  if (c.regulated) return askAgain(c, left);
  for (const p of left) approve(c, p, "silence");
  w.closedTold = c.at;
  if (left.length > 0) await tell(c, "scripts/closed", "stage",
    socialLine("scripts-closed", { count: left.length }));
  await save(c);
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
    await c.e.records.put("senior-queue",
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

/** Makes each video whose script is approved, once, in groups of four;
 * a video with its script still open is not touched. `after` takes a
 * made video on to the senior seat's check. */
export async function makeApproved(c: Ctx, after: Made) {
  const todo = c.rec.pieces.filter((p) => p.scripting?.status
    === "approved" && !p.scripting.made);
  if (!c.p.makeVideo) return;
  for (let i = 0; i < todo.length; i += 4) {
    await Promise.all(todo.slice(i, i + 4).map(async (p) => {
      const ran = await runSlot(c.e, c.row, c.client, `${c.order}:video`,
        `social-order:${c.order}:video:${p.id}:${p.scripting!.edits}`, c.at,
        c.zone, async () => {
          const s = p.scripting!;
          const m = await c.p.makeVideo!(c.client, c.order,
            { ...p, script: s.text }, s.text);
          if (m.blocked) {
            // nothing to show: set aside, and the team is told at once
            s.made = true;
            Object.assign(p, { blocked: m.blocked, noFile: m.noFile,
              misses: 2, reasons: [...m.blocked], check: "returned",
              checkedAt: c.at });
            await save(c);
            await after(c, p);
            return { ok: true };
          }
          takeWords(p, m);
          Object.assign(p, { files: m.files, standIn: m.standIn,
            ...(m.film ? { film: m.film } : {}),
            ...(m.design ? { design: m.design } : {}),
            check: "todo" });
          s.made = true;
          keepStory(c.rec, p);
          await save(c);
          await after(c, p);
          return { ok: true };
        });
      if (ran) c.out.push(ran);
    }));
  }
}
