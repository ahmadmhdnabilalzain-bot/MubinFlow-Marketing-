// The first set of a social order, piece by piece (LEDGER 4re, 4ry):
// made once, judged by the senior seat before the client sees it, and
// kept as each step is done, so a crash and a retry make nothing twice.
// A piece the seat returns is made again once with its reasons, then
// held: the agency is told why, and the seat judges it again each day
// until it passes, when the piece is released to the client.
import { hoursSince } from "./social-order-rules";
import {
  keepStory, save, show, slots, tell, type Ctx,
} from "./social-order-ctx";
import { makingLine, socialLine } from "./social-order-lines";
import { calendarize } from "./social-month";
import {
  announceScripts, isVideo, planned, scripted, scriptWindow, tellScript,
} from "./social-script";
import type { PicturePipe } from "./social-look";
import type { PieceState, SocialFacts, SocialPiece }
  from "./social-order-types";
import type { JobResult } from "./types";

/** How long a held piece waits before the seat judges it again. */
export const RECHECK_HOURS = 24;
const QUEUE = "senior-queue";
/** The seat of the client-comms matter (org/approvals.json). */
const SEAT = "account-manager";

export const plain = (p: SocialPiece): SocialPiece => ({ id: p.id, kind: p.kind,
  platform: p.platform, day: p.day, caption: { ...p.caption },
  files: [...p.files], standIn: p.standIn,
  ...(p.film ? { film: { ...p.film } } : {}),
  ...(p.design ? { design: { ...p.design } } : {}),
  ...(p.hashtags ? { hashtags: [...p.hashtags] } : {}),
  ...(p.form ? { form: p.form } : {}),
  ...(p.left ? { left: [...p.left] } : {}) });

type Verdict = { piece: SocialPiece } | { reasons: string[] };

/** The senior seat judges a piece before the client sees it; a piece
 * it returns is made again once with its reasons, then held. */
export async function vetted(c: Ctx, piece: SocialPiece,
  mayRewrite = true): Promise<Verdict> {
  let cur = piece;
  // words the client approved are not sent back to the writer
  for (let tries = 0; mayRewrite && tries < 2; tries++) {
    const a = await c.p.senior(c.client, c.order, cur);
    if (a.ok) return { piece: a.piece ?? cur };
    cur = await c.p.repair(c.client, c.order, cur, a.reasons);
  }
  const last = await c.p.senior(c.client, c.order, cur);
  return last.ok ? { piece: last.piece ?? cur }
    : { reasons: last.reasons };
}

const queueKey = (c: Ctx, p: PieceState) =>
  `${c.client}/${c.order}/${p.id}/held`;

/** The client is told once; the agency's queue holds the reasons. */
async function tellHold(c: Ctx, p: PieceState) {
  await tell(c, `${p.id}/hold`, "stage", socialLine("hold", slots(p)));
  // one missed picture is asked for again before anyone is troubled
  if (p.noFile && (p.misses ?? 1) < 2) return;
  if (await c.e.records.get(QUEUE, queueKey(c, p)) !== undefined) return;
  await c.e.records.put(QUEUE, queueKey(c, p), { client: c.client,
    order: c.order, piece: p.id, seat: SEAT, kind: "piece-held",
    status: "open", reasons: p.reasons ?? [], at: c.at,
    by: { kind: "system", id: "social-order" } });
}

// a piece gone on although something was still said against it is for
// the lead's report; nothing is held for it
async function tellLeft(c: Ctx, p: PieceState) {
  const key = `${c.client}/${c.order}/${p.id}/left`;
  if (await c.e.records.get(QUEUE, key) !== undefined) return;
  await c.e.records.put(QUEUE, key, { client: c.client, order: c.order,
    piece: p.id, seat: SEAT, kind: "piece-left", status: "open",
    reasons: p.left, at: c.at,
    by: { kind: "system", id: "social-order" } });
}

/** A piece whose files are not there is never presented: it is held
 * alone and its maker asked again. */
async function filesThere(c: Ctx, p: PieceState) {
  const gone = await c.p.missing?.(c.client, c.order, plain(p)) ?? [];
  if (!gone.length) return true;
  const reasons = [`no file on disk: ${gone.join(", ")}`];
  Object.assign(p, { status: "held", check: "returned", reasons,
    blocked: reasons, noFile: true, misses: (p.misses ?? 0) + 1,
    checkedAt: c.at });
  await save(c);
  return false;
}

/** A shown or approved piece whose picture is gone is set aside too:
 * it is drawn again, and nothing is sent without it. */
export async function checkFiles(c: Ctx) {
  if (c.rec.delivered) return;
  for (const p of c.rec.pieces) {
    if (p.check === "passed" && p.status !== "held") await filesThere(c, p);
  }
}

/** One piece, as far as it goes; each step is kept before the next. */
export async function carry(c: Ctx, p: PieceState) {
  if (p.check === "todo" && await filesThere(c, p)) {
    const v = await vetted(c, plain(p), !(p.scripting && !isVideo(p)));
    if ("piece" in v) Object.assign(p, v.piece, { check: "passed" });
    else Object.assign(p, { check: "returned", reasons: v.reasons,
      checkedAt: c.at });
    await save(c);
  }
  if (p.left) await tellLeft(c, p);
  if (p.check === "passed" && p.status === "held") {
    keepStory(c.rec, p);
    // the month is shown whole (4wm); a piece passing after that is
    // shown by itself
    if (c.rec.making?.shownAt) await show(c, p, "preview");
    await save(c);
  } else if (p.check === "returned") await tellHold(c, p);
}

export async function makeFirstSet(c: Ctx, f: SocialFacts):
  Promise<JobResult> {
  const { count } = f;
  // pieces kept by an earlier try are not made again
  if (c.rec.pieces.length === 0) {
    // the month's own message said it already (4wm)
    if (!c.rec.making) await tell(c, "making", "stage",
      makingLine(f, count));
    // script-first (4xa): the plan, with a script for every video and
    // no video made; otherwise the whole set as before
    const made = c.p.makePlan
      ? await c.p.makePlan(c.client, c.order, count, c.at, c.rec.firstDay,
        c.rec.mix)
      : await c.p.makeSet(c.client, c.order, count, c.at, c.rec.firstDay,
        c.rec.mix);
    if (!made.ok) return { ok: false, code: "failed",
      message: made.message };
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
    // words read first have no window: silence never approves them
    if (!f.wordsFirst && scripted(set).length > 0) c.rec.scripts = {
      ...scriptWindow(c.at) };
    const cal = c.rec.firstDay ? calendarize(c, set) : [];
    c.rec.pieces = set.map((m, i): PieceState => ({ ...m,
      ...(cal[i] ? { day: cal[i].day, time: cal[i].time,
        publishAt: cal[i].publishAt, storyAt: cal[i].storyAt,
        timeSource: cal[i].timeSource } : {}),
      status: "held", stage: "first", reminded: false, revised: 0,
      ...planned(m, c.at, c.rec.scripts?.deadline ?? c.at) }));
    await save(c);
    await announceScripts(c);
    if (f.wordsFirst) for (const x of c.rec.pieces) {
      if (x.scripting) await tellScript(c, x);
    }
  }
  for (const p of c.rec.pieces) await carry(c, p);
  c.rec.made = true;
  await save(c);
  return { ok: true };
}

/** A blocked piece is tried again, alone: nothing else is made. */
export async function takeUp(c: Ctx, p: PieceState, release?: string) {
  p.checkedAt = c.at;
  const got = await c.p.retake?.(c.client, c.order, plain(p), release);
  if (!got && p.noFile) {
    p.misses = (p.misses ?? 1) + 1;
    await tellHold(c, p);
  }
  if (got) {
    delete p.blocked;
    delete p.reasons;
    delete p.noFile;
    delete p.misses;
    // the slot the client was given stays
    const { day } = p;
    Object.assign(p, got, planned(got, c.at, c.at), { day });
    const q = await c.e.records.get<object>(QUEUE, queueKey(c, p));
    if (q) await c.e.records.put(QUEUE, queueKey(c, p), { ...q,
      status: "released", releasedAt: c.at });
    if (p.scripting) await tellScript(c, p);
    else await carry(c, p);
  }
  await save(c);
}

/** A held piece the seat now passes goes to the client. The seat is
 * asked again once a day, never every tick. */
export async function releaseHeld(c: Ctx) {
  for (const p of c.rec.pieces) {
    const held = p.status === "held" && p.check !== "todo"
      && p.check !== "passed" && p.check !== "script";
    // a first missed picture is asked again on the next run
    const soon = p.noFile && (p.misses ?? 1) < 2 && p.checkedAt !== c.at;
    if (!held || (!soon && p.checkedAt !== undefined
      && hoursSince(p.checkedAt, c.at) < RECHECK_HOURS)) continue;
    if (p.blocked) {
      // one piece's fault stops no other: it waits for the next day
      await takeUp(c, p).catch(async (x) => {
        p.checkedAt = c.at;
        p.reasons = [...p.blocked ?? [], String((x as Error).message)];
        await tellHold(c, p);
        await save(c);
      });
      continue;
    }
    const a = await c.p.senior(c.client, c.order, plain(p));
    p.checkedAt = c.at;
    if (!a.ok) p.reasons = a.reasons;
    else {
      Object.assign(p, a.piece ?? {}, { check: "passed" });
      keepStory(c.rec, p);
      if (c.rec.making?.shownAt) await show(c, p, "preview");
      const q = await c.e.records.get<object>(QUEUE, queueKey(c, p));
      if (q) await c.e.records.put(QUEUE, queueKey(c, p), { ...q,
        status: "released", releasedAt: c.at });
    }
    await save(c);
  }
}
