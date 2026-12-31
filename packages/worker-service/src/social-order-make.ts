// The first set of a social order, piece by piece (LEDGER 4re, 4ry):
// made once, judged by the senior seat before the client sees it, and
// kept as each step is done, so a crash and a retry make nothing twice.
// A piece the seat returns is made again once with its reasons, then
// held: the agency is told why, and the seat judges it again each day
// until it passes, when the piece is released to the client.
import { changeTeamRow, openTeamRow, TEAM_QUEUE } from "@payroll/contract";
import type { Counted } from "./social-package";
import { postWords } from "./delay-late";
import { delayed, delayMatter, delayPassed } from "./delay-lines";
import { hoursSince } from "./social-order-rules";
import { keepStory, save, show, type Ctx, tellPromise }
  from "./social-order-ctx";
import { makingLine } from "./social-order-lines";
import { closeRows } from "./order-close";
import { stopAsked, stoppedSince, DONE } from "./order-held";
import {
  endChange, endedByStop, heldAnswered, piecePassed, raiseHeld,
} from "./social-order-held";
import { calendarize } from "./social-month";
import { captionFaults } from "./social-caption-gate";
import { notMade, notWhole } from "./social-whole";
import { partAnswered, partHeld, partNote, remade }
  from "./social-remake";
import {
  announceScripts, isVideo, planned, scripted, scriptWindow,
} from "./social-script";
import type { PicturePipe } from "./social-look";
import type { MadeSet, PieceState, SeniorAnswer, SocialFacts, SocialPiece }
  from "./social-order-types";
import type { HeldRow, JobResult } from "./types";

/** How long a held piece waits before the seat judges it again. */
export const RECHECK_HOURS = 24;
const QUEUE = TEAM_QUEUE;
/** The seat of the client-comms matter (org/approvals.json). */
const SEAT = "account-manager" as const;

export const plain = (p: SocialPiece): SocialPiece => ({ id: p.id, kind: p.kind,
  platform: p.platform, day: p.day, caption: { ...p.caption },
  files: [...p.files], standIn: p.standIn,
  unsent: p.unsent,
  ...(p.film ? { film: { ...p.film } } : {}),
  ...(p.design ? { design: { ...p.design } } : {}),
  ...(p.hashtags ? { hashtags: [...p.hashtags] } : {}),
  ...(p.form ? { form: p.form } : {}),
  ...(p.left ? { left: [...p.left] } : {}) });

type Verdict = { piece: SocialPiece }
  | { reasons: string[]; unprepared?: boolean; held?: boolean;
    rows?: HeldRow[] };

/** The gates of words first, then the senior seat; a piece the seat
 * mends is read by the gates again. */
async function judge(c: Ctx, p: SocialPiece): Promise<SeniorAnswer> {
  // the daily asking passes no piece that lacks a part either
  const gone = notMade(p) ? null : notWhole(p);
  if (gone) return { ok: false, reasons: [gone], held: true,
    rows: [partHeld(p as PieceState, gone, c.at)] };
  const rules = await c.p.captionRules?.(c.client, c.order);
  const before = await captionFaults(p, rules);
  if (before.length) return { ok: false, reasons: before };
  const rows = c.rec.pieces.find((x) => x.id === p.id)?.talkHeld ?? [];
  const a = await c.p.senior(c.client, c.order, p,
    () => stopAsked(c.e, c.client, rows));
  if (!a.ok || !a.piece) return a;
  const after = await captionFaults(a.piece, rules);
  return after.length ? { ok: false, reasons: after } : a;
}

/** The senior seat judges a piece before the client sees it; a piece
 * it returns is made again once with its reasons, then held. */
export async function vetted(c: Ctx, piece: SocialPiece): Promise<Verdict> {
  let cur = piece;
  // a film held for its parts, from the first make, a change or a rework,
  // is held so: no seat is asked about it as an error
  const held = (): Verdict | undefined => {
    if (cur.film?.unprepared) return { unprepared: true,
      reasons: [cur.film.error ?? "the film is not prepared"],
      // every held film has its row from the start: a kept file that
      // cannot be read has its own, any other the piece's
      rows: cur.film.rows ?? [partHeld(cur as PieceState,
        cur.film.error ?? "the film is not prepared", c.at)] };
    // any other missing part holds it too: no seat, no making again
    const gone = notMade(cur) ? null : notWhole(cur);
    return gone ? { held: true, reasons: [gone],
      rows: [partHeld(cur as PieceState, gone, c.at)] } : undefined;
  };
  for (let tries = 0; tries < 2; tries++) {
    const no = held();
    if (no) return no;
    const a = await judge(c, cur);
    if (a.ok) return { piece: a.piece ?? cur };
    // a talk holds it: a make would answer nothing
    if (a.held) return heldVerdict(a);
    cur = await c.p.repair(c.client, c.order, cur, a.reasons);
  }
  const no = held();
  if (no) return no;
  const last = await judge(c, cur);
  return last.ok ? { piece: last.piece ?? cur }
    : last.held ? heldVerdict(last) : { reasons: last.reasons };
}

const heldVerdict = (a: SeniorAnswer & { ok: false }): Verdict =>
  ({ reasons: a.reasons, held: true,
    ...(a.rows ? { rows: a.rows } : {}) });

const queueKey = (c: Ctx, p: PieceState) =>
  `${c.client}/${c.order}/${p.id}/held`;

const postMatter = (c: Ctx, p: PieceState) =>
  delayMatter(`social-order:${c.order}`, `post:${p.id}`);

/** The piece came, or will not: its delay matter is over. */
export const holdOver = (c: Ctx, p: PieceState) =>
  delayPassed(c.e, c.client, postMatter(c, p), c.at);

/** The client is told of the held post once, with no time promised. A
 * talk's hold has its alarm; any other hold's reasons go on the
 * agency's queue. */
export async function tellHold(c: Ctx, p: PieceState) {
  await delayed(c.e, c.client, { matter: postMatter(c, p), at: c.at,
    team: true, what: postWords(p) });
  if (p.talkHeld) return;
  if (await c.e.records.get(QUEUE, queueKey(c, p)) !== undefined) return;
  await openTeamRow(c.e.records, queueKey(c, p), { client: c.client,
    order: c.order, piece: p.id, seat: SEAT, kind: "piece-held",
    status: "open", reasons: p.reasons ?? [], at: c.at,
    by: { kind: "system", id: "social-order" } });
}

// a piece gone on although something was still said against it is for
// the lead's report; nothing is held for it
async function tellLeft(c: Ctx, p: PieceState) {
  const key = `${c.client}/${c.order}/${p.id}/left`;
  if (await c.e.records.get(QUEUE, key) !== undefined) return;
  await openTeamRow(c.e.records, key, { client: c.client, order: c.order,
    piece: p.id, seat: SEAT, kind: "piece-left", status: "open",
    reasons: p.left, at: c.at,
    by: { kind: "system", id: "social-order" } });
}

/** One piece, as far as it goes; each step is kept before the next. */
export async function carry(c: Ctx, p: PieceState) {
  if (p.check === "todo") {
    const v = await vetted(c, plain(p));
    if ("piece" in v && await stoppedBeforePass(c, p, v.piece)) {
      return save(c);
    }
    // a video held until now comes with its script: the client reads it
    // and approves it before anything is made
    if ("piece" in v && !p.scripting && isVideo(v.piece) && v.piece.script) {
      c.rec.scripts ??= { ...scriptWindow(c.at, c.hours) };
      Object.assign(p, v.piece, planned(v.piece, c.at,
        c.rec.scripts.deadline));
      await save(c);
      return announceScripts(c);
    }
    if ("piece" in v) Object.assign(p, v.piece, { check: "passed" });
    else Object.assign(p, { check: v.unprepared ? "unprepared"
      : "returned", reasons: v.reasons,
      checkedAt: c.at });
    if (!("piece" in v)) await raiseHeld(c, p, v.rows);
    await save(c);
  }
  if (p.left) await tellLeft(c, p);
  if (p.check === "passed" && p.status === "held") {
    await holdOver(c, p);
    keepStory(c.rec, p);
    // the month is shown whole (4wm); a piece passing after that is
    // shown by itself
    if (c.rec.making?.shownAt) await show(c, p);
    await save(c);
  } else if (p.check === "returned" || p.check === "unprepared") {
    await tellHold(c, p);
  }
}

/** A make held on a talk rests on its alarm; any other is tried again. */
async function makeFailed(c: Ctx, made: MadeSet & { ok: false }):
  Promise<JobResult> {
  if (!made.held) return { ok: false, code: "failed", message: made.message };
  await raiseHeld(c, c.rec, made.held);
  await save(c);
  return { ok: false, code: "held", message: made.message, held: made.held };
}

export async function makeFirstSet(c: Ctx, f: Counted):
  Promise<JobResult> {
  const { count } = f;
  // pieces kept by an earlier try are not made again
  if (c.rec.pieces.length === 0) {
    // the month's own message said it already (4wm)
    if (!c.rec.making) await tellPromise(c, "making",
      makingLine(f, count));
    // script-first (4xa): the plan, with a script for every video and
    // no video made; otherwise the whole set as before
    const made = c.p.makePlan
      ? await c.p.makePlan(c.client, c.order, count, c.at, c.rec.firstDay,
        c.rec.mix)
      : await c.p.makeSet(c.client, c.order, count, c.at, c.rec.firstDay,
        c.rec.mix);
    if (!made.ok) return makeFailed(c, made);
    await closeRows(c.e, c.client, c.rec.talkHeld ?? [], DONE,
      c.at);
    delete c.rec.talkHeld;
    await piecePassed(c, c.rec);
    // the picture pipe (4vy): two ports, off unless the ports carry them
    const pipe = (c.p as { pipe?: PicturePipe }).pipe;
    let set = made.pieces;
    // a port that fails leaves the set as made: the pieces are paid for
    // and a retry must not make them again
    for (const port of [pipe?.people, pipe?.look]) {
      if (!port) continue;
      try { set = await port(set); } catch { /* the set stays as made */ }
    }
    // the whole month's days and times, from the chosen first day
    const best = await c.p.bestHours?.(c.client, c.order).catch(
      () => undefined);
    if (best) c.rec.best = best;
    if (scripted(set).length > 0) c.rec.scripts = {
      ...scriptWindow(c.at, c.hours) };
    const cal = c.rec.firstDay ? calendarize(c, set) : [];
    c.rec.pieces = set.map((m, i): PieceState => ({ ...m,
      ...(cal[i] ? { day: cal[i].day, time: cal[i].time,
        publishAt: cal[i].publishAt, storyAt: cal[i].storyAt,
        timeSource: cal[i].timeSource } : {}),
      status: "held", stage: "first", reminded: false, revised: 0,
      ...planned(m, c.at, c.rec.scripts?.deadline ?? c.at) }));
    await save(c);
    await announceScripts(c);
  }
  for (const p of c.rec.pieces) await carry(c, p);
  c.rec.made = true;
  await save(c);
  return { ok: true };
}

/** A video held for its film's test take is made again once for each
 * take that passed; its approved script stands. */
export async function resumeHeld(c: Ctx) {
  for (const p of c.rec.pieces) {
    const s = p.scripting;
    if (p.check !== "unprepared" || !s?.made || !c.p.filmPassed) continue;
    const passed = await c.p.filmPassed(c.client, c.order, p);
    if (passed <= (s.resumed ?? 0)) continue;
    Object.assign(s, { made: false, resumed: passed });
    await save(c);
  }
}

/** A held piece the seat now passes goes to the client. One held on a
 * talk waits for its alarm's answer and is then asked at once; any
 * other is asked again once a day, never every tick. */
export async function releaseHeld(c: Ctx, again: {
  change: (p: PieceState) => Promise<void>;
  /** How this road takes a made piece on; the month's by default. */
  carry?: (c: Ctx, p: PieceState) => Promise<unknown> }) {
  for (const p of c.rec.pieces) {
    const talk = p.talkHeld !== undefined;
    // a film held for its parts waits for them; one with an alarm, on it
    const held = p.status === "held" && p.check !== "todo"
      && p.check !== "passed" && p.check !== "script"
      && (p.check !== "unprepared" || talk);
    if (!held) continue;
    if (partNote(p)) {
      await partAnswered(c, p, { plain, carry: again.carry ?? carry });
      await save(c);
      continue;
    }
    const waits = talk && !await heldAnswered(c, p, () => save(c));
    if (await endedByStop(c, p)) continue;
    if (waits) continue;
    if (!talk && p.checkedAt !== undefined
      && hoursSince(p.checkedAt, c.at) < RECHECK_HOURS) continue;
    if (p.check !== "unprepared") await rejudge(c, p);
    else await remade(c, p, again);
    await save(c);
  }
}

/** A stop said while the piece was being made is looked at right before
 * it passes: what was made is kept and the piece is stopped. A piece
 * that does pass closes its rows. */
async function stoppedBeforePass(c: Ctx, p: PieceState,
  made: Partial<SocialPiece>): Promise<boolean> {
  // answered rows whose note was used up end with the piece's own pass
  if (!p.talkHeld) {
    await piecePassed(c, p);
    return false;
  }
  const rec = { held: p.talkHeld };
  if (await stoppedSince(c.e, c.client, rec, c.at,
    async (said) => c.p.release?.(c.client, c.order, said))) {
    if (p.before) {
      await endChange(c, p);
      return true;
    }
    Object.assign(p, made, { check: "returned", talkHeld: rec.held,
      reasons: ["stopped by our team"], checkedAt: c.at });
    return true;
  }
  await closeRows(c.e, c.client, p.talkHeld, "the piece passed", c.at);
  delete p.talkHeld;
  await piecePassed(c, p);
  if (p.before) delete p.awaitsYes;
  delete p.before;
  return false;
}

async function rejudge(c: Ctx, p: PieceState) {
  const a = await judge(c, plain(p));
  p.checkedAt = c.at;
  if (!a.ok) {
    p.reasons = a.reasons;
    await raiseHeld(c, p, a.held ? a.rows : undefined);
    if (p.talkHeld) return;
    return tellHold(c, p);
  }
  if (await stoppedBeforePass(c, p, a.piece ?? {})) return;
  Object.assign(p, a.piece ?? {}, { check: "passed" });
  await holdOver(c, p);
  keepStory(c.rec, p);
  if (c.rec.making?.shownAt) await show(c, p);
  await changeTeamRow(c.e.records, queueKey(c, p),
    { status: "released", releasedAt: c.at });
}
