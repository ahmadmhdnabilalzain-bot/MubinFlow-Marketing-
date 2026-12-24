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
import { captionFaults } from "./social-caption-gate";
import { correctNumbers, lawOfPiece, lawPrime } from "./social-law";
import { PERMITS } from "./permit-said";
import {
  announceScripts, planned, scripted, scriptWindow,
} from "./social-script";
import type { PicturePipe } from "./social-look";
import type { PieceState, SeniorAnswer, SocialFacts, SocialPiece }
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
  ...(p.onPicture ? { onPicture: [...p.onPicture] } : {}),
  ...(p.hashtags ? { hashtags: [...p.hashtags] } : {}),
  ...(p.form ? { form: p.form } : {}),
  ...(p.left ? { left: [...p.left] } : {}),
  ...scriptFor(p) });

// the words the client approved, where the video has been through that
function scriptFor(p: SocialPiece & Partial<Pick<PieceState,
  "scripting">>) {
  const s = p.scripting?.text ?? p.script;
  return s ? { script: { ...s } } : {};
}

type Verdict = { piece: SocialPiece }
  | { reasons: string[]; unprepared?: boolean; need?: string };

/** The gates of words first, then the senior seat; a piece the seat
 * mends is read by the gates again. */
async function judge(c: Ctx, p: SocialPiece): Promise<SeniorAnswer> {
  const rules = await c.p.captionRules?.(c.client, c.order);
  const before = await captionFaults(p, rules);
  if (before.length) return { ok: false, reasons: before };
  const a = await c.p.senior(c.client, c.order, p);
  if (!a.ok) return a;
  if (a.piece) {
    const after = await captionFaults(a.piece, rules);
    if (after.length) return { ok: false, reasons: after };
  }
  const law = await lawOfPiece(c, a.piece ?? p);
  if (!law.ok || !law.piece) return law;
  // the permit number counts in the limit, and is never what is cut
  const over = await captionFaults(law.piece, rules);
  return over.length ? { ok: false, over: true, reasons: [...over, "the "
    + "permit number line is added to the caption: leave room for it"] }
    : law;
}

/** A repair keeps a video's script, so its words stay with it. */
async function mended(c: Ctx, p: SocialPiece, why: string[]) {
  const next = await c.p.repair(c.client, c.order, p, why);
  return p.script ? { ...next, script: next.script ?? p.script } : next;
}

/** The senior seat judges a piece before the client sees it; a piece
 * it returns is made again once with its reasons, then held. */
export async function vetted(c: Ctx, piece: SocialPiece): Promise<Verdict> {
  let cur = piece;
  // a film held for its parts, from the first make, a change or a rework,
  // is held so: no seat is asked about it as an error
  const held = () => cur.film?.unprepared ? { unprepared: true,
    reasons: [cur.film.error ?? "the film is not prepared"] } : undefined;
  for (let tries = 0; tries < 2; tries++) {
    const no = held();
    if (no) return no;
    const a = await judge(c, cur);
    if (a.ok) return { piece: a.piece ?? cur };
    if (a.need) return { reasons: a.reasons, need: a.need };
    cur = await mended(c, cur, a.reasons);
  }
  const no = held();
  if (no) return no;
  let last = await judge(c, cur);
  // two rewrites did not do it: the managing director picks the road
  if (!last.ok && last.refused && c.p.law) {
    const road = await c.p.law.road({ client: c.client,
      platform: cur.platform, words: [cur.caption.en ?? ""],
      reasons: last.reasons.join("; ") });
    cur = await mended(c, cur, [`Take another road, chosen by the `
      + `managing director: ${road}`, ...last.reasons]);
    last = await judge(c, cur);
  }
  return last.ok ? { piece: last.piece ?? cur } : { reasons: last.reasons,
    ...(last.need ? { need: last.need } : {}) };
}

const queueKey = (c: Ctx, p: PieceState) =>
  `${c.client}/${c.order}/${p.id}/held`;

/** The client is told once; the agency's queue holds the reasons. */
export async function tellHold(c: Ctx, p: PieceState) {
  await tell(c, `${p.id}/hold`, "stage", socialLine("hold", slots(p)));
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

/** One piece, as far as it goes; each step is kept before the next. */
export async function carry(c: Ctx, p: PieceState) {
  if (p.check === "todo") {
    const v = await vetted(c, plain(p));
    if ("piece" in v) Object.assign(p, v.piece, { check: "passed" });
    else Object.assign(p, { check: v.unprepared ? "unprepared"
      : "returned", reasons: v.reasons,
      checkedAt: c.at, ...(v.need ? { need: v.need } : {}) });
    await save(c);
  }
  if (p.left) await tellLeft(c, p);
  if (p.check === "passed" && p.status === "held") {
    keepStory(c.rec, p);
    // the month is shown whole (4wm); a piece passing after that is
    // shown by itself
    if (c.rec.making?.shownAt) await show(c, p);
    await save(c);
  } else if (!p.need
    && (p.check === "returned" || p.check === "unprepared")) {
    await tellHold(c, p);
  }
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
  // a reading that fails here is met again piece by piece, which holds
  await lawPrime(c, c.rec.pieces.filter((p) => p.check === "todo")
    .map(plain)).catch(() => undefined);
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

/** A held piece the seat now passes goes to the client. The seat is
 * asked again once a day, never every tick. */
export async function releaseHeld(c: Ctx) {
  await correctNumbers(c);
  for (const p of c.rec.pieces) {
    const held = p.status === "held" && p.check !== "todo"
      && p.check !== "passed" && p.check !== "script"
      && p.check !== "unprepared";
    if (!held) continue;
    // a piece waiting for a number goes on as soon as it is filed, and
    // is not read again before
    if (p.need) {
      if (!await c.e.records.get(PERMITS, `${c.client}/${p.need}`)) continue;
    } else if (p.checkedAt !== undefined
      && hoursSince(p.checkedAt, c.at) < RECHECK_HOURS) continue;
    let a = await judge(c, plain(p));
    if (!a.ok && a.over) {
      const cur = await mended(c, plain(p), a.reasons);
      a = await judge(c, cur);
      if (a.ok) a = { ok: true, piece: a.piece ?? cur };
    }
    p.checkedAt = c.at;
    if (!a.ok) {
      p.reasons = a.reasons;
      // refused for another reason: told, and read once a day again
      if (p.need && !a.need) await tellHold(c, p);
      if (a.need) p.need = a.need;
      else delete p.need;
    } else {
      delete p.need;
      Object.assign(p, a.piece ?? {}, { check: "passed" });
      keepStory(c.rec, p);
      if (c.rec.making?.shownAt) await show(c, p);
      const q = await c.e.records.get<object>(QUEUE, queueKey(c, p));
      if (q) await c.e.records.put(QUEUE, queueKey(c, p), { ...q,
        status: "released", releasedAt: c.at });
    }
    await save(c);
  }
}
