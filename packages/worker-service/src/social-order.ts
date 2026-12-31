import { noteNudge, reminded } from "./silence-nudge";
import { deliveredFault } from "./social-mix-delivered";
import { makerGaveUp, teamChanges } from "./social-team-change";
import { roundsOf } from "@payroll/engine/marketing";
import { isOwnOrder } from "./own-order";
import { jobFailed, runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import {
  chosenHours, later, noteUnread, watchUnsent,
} from "./answer-window";
import { rulesOf } from "./silence";
import { isSocialClosed } from "./social-order-close";
import { deliveryHold } from "./talk-hold";
import { heldBack } from "./social-whole";
import { watchUndelivered } from "./social-undelivered";
import { lessNotMade } from "./social-mix-delivered";
import {
  answerOf, heardAt, keepStory, lineFor, previewOf, save, show, shownKey,
  slots, storyOf, tell, tellShown, type Ctx, type Kept,
} from "./social-order-ctx";
import { closeRows } from "./order-close";
import { endedByStop, heldAnswered, piecePassed, raiseHeld }
  from "./social-order-held";
import { waitForYes, yesGiven } from "./social-order-yes";
import { packageOnFile, type Counted } from "./social-package";
import { resumeHeld, tellHold, carry, makeFirstSet, plain, releaseHeld, vetted }
  from "./social-order-make";
import { directionSettled } from "./social-direction";
import { noted, readLeftOver } from "./social-order-comments";
import { clientSaidYes, silenceMay, tellNewDay, timedLine }
  from "./social-film-watch";
import { madeSoFar, unanswered } from "./social-turns";
import { carryAndShow, checkMade, makeNextPiece, makeScripted }
  from "./social-one-by-one";
import {
  makeApproved, reopenScript, takeScriptAct, takeScriptComment, watchScripts,
  watchVideos,
} from "./social-script";
import { freeChange, hoursSince, reminderDue, silenceApproves }
  from "./social-order-rules";
import { leftOutLine, socialLine } from "./social-order-lines";
import { noteChange, promised } from "./social-promise";
import {
  monthSilence, lateYes, tellWaiting, showMonth, startMaking, watchWindow,
} from "./social-month";
import type {
  ClientAct, PieceState, SocialFacts, SocialOrderPorts, SocialPiece,
  SocialRecord,
} from "./social-order-types";
import type { JobResult } from "./types";

export type { SocialRecord, SocialOrderPorts, SocialPiece, ClientAct };
export { storyOf };

const COLLECTION = "social-order";

/** A second act on a piece in one tick finds it moved on: it is said
 * so to the client, never dropped without a word. */
async function busy(c: Ctx, a: ClientAct) {
  const p = c.rec.pieces.find((x) => x.id === a.piece);
  const line = p?.status === "revising" ? "busy-revising"
    : p?.status === "approved" ? "busy-approved" : null;
  if (p && line) await tell(c, `${p.id}/busy/${a.id}`, "stage",
    socialLine(line, slots(p)));
}

/** The client's acts, oldest first: one still waiting keeps the later
 * ones on its piece behind it. */
async function takeActs(c: Ctx) {
  const held = new Set<string>();
  for (const a of await c.p.acts(c.client, c.order)) {
    if (!held.has(a.piece) && !await takeAct(c, a)) held.add(a.piece);
  }
}

/** Takes one act; false while it has to wait. */
async function takeAct(c: Ctx, a: ClientAct): Promise<boolean> {
  if (a.kind === "script-approve" || a.kind === "script-edit") {
    return await takeScriptAct(c, a) && taken(c, a);
  }
  // a comment is read for what it teaches before anything is changed
  const read = a.kind === "comment"
    ? await noted(c, a, a.piece, a.text) : undefined;
  // a comment on a script still open revises it; it stays open
  const said = a.kind === "comment" ? await takeScriptComment(c, a) : null;
  if (said !== null) return said && taken(c, a);
  // said of a video not yet shown: it waits for the video, which alone
  // can be changed
  if (a.kind === "comment" && read?.changesPiece !== false
    && c.rec.pieces.some((x) => x.id === a.piece && x.status === "held"
      && x.scripting?.status === "approved")) return false;
  const p = c.rec.pieces.find((x) => x.id === a.piece
    && x.status === "waiting");
  if (!p) await busy(c, a);
  if (p && a.kind === "approve") {
    await clientSaidYes(c, p);
    lateYes(c, p);
    p.status = "approved"; p.approvedBy = "client";
    p.approvedAt = c.at;
    if (p.awaitsYes) await yesGiven(c, p);
  } else if (p && a.kind === "comment" && read?.changesPiece === false) {
    // a question only: answered in words, and no round is used
  } else if (p && a.kind === "comment") {
    const d = freeChange(c.rec.pieces, p, a.text);
    if (d.ok) {
      p.before = structuredClone(p);
      p.status = "revising"; p.request = a.text; p.asked = a.id;
      const n = roundsOf(p.revised);
      await tell(c, `${p.id}/revising${n > 0 ? `-${n + 1}` : ""}`, "stage",
        socialLine("revising", slots(p)));
    } else {
      await tell(c, `${p.id}/revision-used`, "stage",
        socialLine("revision-used"));
    }
  }
  return taken(c, a);
}

/** What the act did is kept before the act is marked as taken, so a
 * later failure in the tick never loses the client's word. */
async function taken(c: Ctx, a: ClientAct) {
  await save(c);
  await c.p.settle(c.client, c.order, a.id);
  return true;
}

async function reviseOne(c: Ctx, p: PieceState) {
  const changed = await c.p.revise(c.client, c.order, p, p.request ?? "");
  // the comment could not be read yet: its row, and the change waits
  if ("held" in changed) {
    await raiseHeld(c, p, changed.held);
    return changed.held;
  }
  // it was read: a row not filed again is over, with its alarm; one that
  // comes back keeps its alarm, so a person's answer still reaches it
  const over = async (still: { matter: string }[] = []) => {
    const again = new Set([...(changed.film?.rows ?? []), ...still]
      .map((r) => r.matter));
    await closeRows(c.e, c.client, (p.talkHeld ?? [])
      .filter((h) => !again.has(h.matter)), "the change was read", c.at);
    p.talkHeld = p.talkHeld?.filter((h) => again.has(h.matter));
    if (!p.talkHeld?.length) delete p.talkHeld;
  };
  const { rescript, ...next } = changed;
  if (rescript) {
    await over();
    await reopenScript(c, Object.assign(p, next), rescript);
    return;
  }
  // a changed piece is read by the senior seat like a new one; one that
  // does not pass is made again by the slot, and never shown
  const v = await vetted(c, { ...plain({ ...p, ...next }),
    ...(p.request ? { request: p.request } : {}),
    revised: roundsOf(p.revised) });
  // a change that waits for parts, a take or a talk is a hold, not a
  // failure: a retry would buy the change again
  const waits = !("piece" in v) && (v.unprepared || v.held);
  await over(waits ? v.rows : []);
  if (!("piece" in v) && (v.unprepared || v.held)) {
    Object.assign(p, next, { status: "held",
      check: v.unprepared ? "unprepared" : "returned",
      reasons: v.reasons, checkedAt: c.at });
    await raiseHeld(c, p, v.rows);
    await tellHold(c, p);
    return;
  }
  if (!("piece" in v)) throw new Error(`the change to ${p.id} did not `
    + `pass our own review: ${v.reasons.join("; ")}`);
  delete p.left;
  delete p.talkHeld;
  await piecePassed(c, p);
  delete p.before;
  // a change our team asked uses none of the client's rounds
  const ours = p.ours;
  const used = roundsOf(p.revised) + (ours ? 0 : 1);
  Object.assign(p, next, v.piece, { status: "waiting", stage: "final",
    revised: used });
  if (ours) {
    delete p.request;
    delete p.ours;
  }
  // the change landed: nothing waits on the one that was ended
  delete p.awaitsYes;
  if (ours) {
    // a film we changed ourselves goes on the client's yes alone
    p.awaitsYes = true;
    // the one line that shows our new film, and it is true
    await tell(c, `${p.id}/${p.asked}`, "stage",
      socialLine("ours-changed"), previewOf(c, p));
  }
  keepStory(c.rec, p);
  // one at a time, a change released late waits its turn
  if (c.oneByOne && c.rec.pieces.some((x) => x !== p && unanswered(x))) {
    p.status = "held";
    return;
  }
  await show(c, p, undefined, { quiet: ours === true });
}

/** A change is a paid job of its own: the comment is kept first, a
 * failure is tried again after a wait, and the third tells the client. */
async function reviseDue(c: Ctx) {
  for (const p of c.rec.pieces.filter((x) => x.status === "revising")) {
    const waits = p.talkHeld !== undefined
      && !await heldAnswered(c, p, () => save(c));
    if (await endedByStop(c, p)) continue;
    if (waits) continue;
    await save(c);
    const ran = await runSlot(c.e, c.row, c.client,
      `${c.order}:revise:${p.asked ?? ""}`,
      `social-order:${c.order}:revise:${p.id}:${roundsOf(p.revised)}${
        p.ours ? `:${p.asked}` : ""}`, c.at,
      c.zone, async () => {
        const held = await reviseOne(c, p);
        await save(c);
        // held work is not done: its slot stays open for the next asking
        return held ? { ok: false, code: "held", held,
          message: held[0]!.why } : { ok: true };
      });
    if (ran) c.out.push(ran);
    if (ran?.state === "gave-up" && p.ours) await makerGaveUp(c, p);
  }
}

/** Silence: a piece shown with the month is spoken of once for the
 * whole month; any other piece keeps its own words (4ry, 4wm). The
 * window runs from when the client was told: a piece whose message did
 * not go is told again and waits. */
async function watchSilence(c: Ctx) {
  const at = c.rec.making?.shownAt;
  const due = { remind: [] as PieceState[], approved: [] as PieceState[],
    since: c.at, window: 0, hours: undefined as number | undefined };
  for (const p of c.rec.pieces) {
    if (p.status !== "waiting" || p.shownAt === undefined) continue;
    // its change was ended: nothing but the client's yes approves it
    if (p.awaitsYes) {
      await waitForYes(c, p);
      continue;
    }
    const month = p.shownAt === at && p.stage === "first";
    const told = await heardAt(c, month ? "month/preview" : shownKey(p));
    if (told === null) {
      if (!month) await tellShown(c, p);
      continue;
    }
    const held = await promised(c, p, later(p.shownAt, told));
    const since = held?.since ?? later(p.shownAt, told);
    const heard = { ...p, shownAt: since };
    const v = silenceApproves(heard, c.regulated, c.at,
      held?.hours ?? "never");
    const base = nudgeBase(c, p);
    if (v && !await reminded(c.e, c.client, { base, now: c.at,
      scope: `social/${c.order}`,
      end: Date.parse(since) + v.window * 3_600_000 })) {
      p.reminded = true;
      continue;
    }
    if (v && !await silenceMay(c, p)) continue;
    if (v) {
      const was = p.day;
      lateYes(c, p);
      await tellNewDay(c, p, was);
      p.status = "approved"; p.approvedBy = "silence";
      p.approvedAt = c.at;
      if (month) {
        due.approved.push(p); due.window = v.window;
      } else await tell(c, `${p.id}/silence/${p.stage}`, "stage",
        socialLine("silence", { ...slots(p), hours: v.window }));
    } else if (reminderDue(heard, c.at)) {
      p.reminded = true;
      if (month) {
        due.remind.push(p); due.since = since; due.hours = held?.hours;
      } else {
        await remindOne(c, p, since, held?.hours ?? null);
        await noteSocial(c, p, `${p.id}/reminder/${p.stage}`, since,
          held?.hours);
      }
    } else if (held && !c.regulated) {
      // reminded without a date, or before the window was chosen
      await reminded(c.e, c.client, { base, now: c.at,
        scope: `social/${c.order}`,
        end: Date.parse(since) + held.hours * 3_600_000 });
    }
  }
  await monthSilence(c, due);
  for (const p of due.remind) {
    await noteSocial(c, p, "month/reminder", due.since, due.hours);
  }
}

const nudgeBase = (c: Ctx, p: PieceState) =>
  `social/${c.order}/${p.id}/${p.stage}/${roundsOf(p.revised)}`;

/** The reminder counts the hours left, so they run from when it is read. */
async function noteSocial(c: Ctx, p: PieceState, key: string,
  since: string, hours: number | undefined) {
  if (hours === undefined) return;
  await noteNudge(c.e.records, c.client, nudgeBase(c, p), { at: c.at,
    key: `social/${c.order}/${key}`, rel: true,
    until: new Date(Date.parse(since) + hours * 3_600_000).toISOString() });
}

async function remindOne(c: Ctx, p: PieceState, since: string,
  hours: number | null) {
  const left = hours === null ? 0
    : Math.max(1, Math.round(hours - hoursSince(since, c.at)));
  await tell(c, `${p.id}/reminder/${p.stage}`, "reminder",
    await timedLine(c, "reminder", [p], { ...slots(p), left }, hours),
    previewOf(c, p));
}

async function deliverAll(c: Ctx): Promise<JobResult> {
  // only a mix that was sold holds the order: without one, rec.mix is
  // the even share the month is made by
  const sold = (await c.p.facts(c.client, c.order)).perPeriod;
  const other = sold && c.rec.mix
    && deliveredFault(c.rec.pieces, lessNotMade(c.rec.mix, c.rec.notMade));
  if (other) return { ok: false, code: "failed",
    message: `the order is held for our team: ${other}` };
  // the delivery door itself: a film never leaves without its video
  const short = heldBack(c.rec.pieces);
  if (short) return { ok: false, code: "failed",
    message: `the order is held for our team: ${short}` };
  const r = await c.p.deliver(c.client, c.order,
    [...c.rec.pieces, ...c.rec.stories ?? []], c.at, c.rec.notMade);
  if (!r.ok) return { ok: false, code: "failed", message: r.message };
  c.rec.delivered = true; c.rec.done = true; c.rec.step = "done";
  await c.e.records.put("social-delivery", `${c.client}/${c.order}`, {
    client: c.client, order: c.order, name: `${c.order}-content.zip`,
    ref: r.ref, sha256: r.sha256, bytes: r.bytes ?? 0, at: c.at,
    // what was left out, never the manager's words: pages read this
    ...(c.rec.notMade && { notMade: c.rec.notMade.map(
      ({ id, form, day, part }) =>
        ({ id, form, day, ...(part && { part }) })) }) });
  await tell(c, "delivery", "stage", c.rec.notMade
    ? leftOutLine("delivery-missing", c.rec.notMade)
    : socialLine("delivery"),
    `/client/messages/download/${encodeURIComponent(c.order)}/1`);
  await tell(c, "done", "stage", socialLine("done"));
  await save(c);
  return { ok: true };
}

/** The client's own steps: said once, then the order waits. */
async function waitsOnClient(c: Ctx, step: "intake" | "payment") {
  if (c.rec.step !== step) {
    c.rec = { ...c.rec, step, since: c.at };
    await tell(c, step, "stage", socialLine(step));
  }
  await save(c);
  c.out.push({ job: `social-order:${c.order}`, slot: step,
    state: "waiting-client" });
}

/** Payment ends the client's waits: the record's step and day become
 * the payment's, so a wait date from before it can never close a paid
 * order that is in progress (4rm). */
async function paidOn(c: Ctx) {
  if (!["start", "intake", "payment"].includes(c.rec.step)) return;
  c.rec = { ...c.rec, step: "paid", since: c.at };
  await save(c);
}

const allApproved = (c: Ctx) => c.rec.pieces.length > 0
  && c.rec.pieces.every((x) => x.status === "approved");

async function one(c: Ctx) {
  const f = await c.p.facts(c.client, c.order);
  c.regulated = f.regulated;
  const rules = await rulesOf(c.e.records, c.client, c.e.host.ports);
  c.window = rules.silenceHours;
  c.hours = chosenHours(rules.silenceHours);
  c.unread = rules.unread === true;
  await noteUnread(c.e.records, c.client, c.unread, c.at);
  c.rec.answerHours = answerOf(c);
  await teamChanges(c);
  await letGo(c);
  if (c.rec.closed || c.rec.done
    || await isSocialClosed(c.e.records, c.client, c.order)) return;
  if (!f.briefConfirmed) return waitsOnClient(c, "intake");
  // 4re: nothing is made, and no paid call is made, before payment
  if (!f.paid && !(f.ownOrder && isOwnOrder(c.order))) {
    return waitsOnClient(c, "payment");
  }
  const sized = await packageOnFile(c, f);
  if (!sized) return save(c);
  // dated only when it happens on this tick, never for the past
  const was = allApproved(c);
  await paidOn(c);
  if (!await directionSettled(c)) return save(c);
  if (!f.oneByOne) await noteChange(c);
  if (f.oneByOne) {
    // no silence on the owner's test order, so no message says so
    c.hours = null;
    c.rec.answerHours = null;
    c.oneByOne = true;
    return oneByOne(c, sized, was);
  }
  await startMaking(c, sized);
  if (!c.rec.made) {
    if (c.rec.talkHeld && !await heldAnswered(c, c.rec, () => save(c))) {
      return save(c);
    }
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:make`,
      `social-order:${c.order}`, c.at, c.zone,
      () => makeFirstSet(c, sized));
    if (ran) c.out.push(ran);
    if (!c.rec.made) return;
  }
  await releaseHeld(c,
    { change: async (p) => { await reviseOne(c, p); } });
  // a piece made whose check never ended is checked again
  await checkMade(c, carry);
  await watchWindow(c);
  await showMonth(c);
  await takeActs(c);
  // a script nobody answered counts as approved at its deadline; a
  // video is made from its approved script, never before (4xa)
  await watchScripts(c);
  await resumeHeld(c);
  await makeApproved(c, carry);
  await watchVideos(c);
  await showMonth(c);
  await reviseDue(c);
  await watchSilence(c);
  await tellWaiting(c);
  await finish(c, was, allApproved(c));
}

/** The owner's test order (4wr): one piece, then the owner's word.
 * No month window and no silence; a yes after the slot moves it once. */
async function oneByOne(c: Ctx, f: Counted, was: boolean) {
  await releaseHeld(c, { carry: carryAndShow,
    change: async (p) => { await reviseOne(c, p); } });
  await checkMade(c);
  await takeActs(c);
  await makeScripted(c);
  await reviseDue(c);
  await makeNextPiece(c, f);
  await tellWaiting(c);
  await finish(c, was,
    madeSoFar(c) >= f.count && allApproved(c));
}

/** Keeps the tick's work; delivers once every piece is approved. */
async function finish(c: Ctx, was: boolean, complete: boolean) {
  if (!was && complete) c.rec.allApprovedAt ??= c.at;
  await save(c);
  if (complete && !c.rec.delivered) {
    const why = await deliveryHold(c.e, c.client, c.order);
    if (why !== null) {
      c.out.push({ job: `social-order:${c.order}`, slot: "deliver",
        state: "held", why });
      return;
    }
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:deliver`,
      `social-order:${c.order}`, c.at, c.zone, () => deliverAll(c), true);
    if (ran) c.out.push(ran);
  }
  await watchUndelivered(c);
  await save(c);
  await letGo(c);
}

/** A delivered order's left waits are ended, on each tick: a run that
 * stopped after the delivery finishes it here, delivering nothing. */
async function letGo(c: Ctx) {
  if (c.rec.delivered) await c.p.over?.(c.client, c.order);
}

/** Takes each social order of a client forward as far as it goes. */
export async function socialOrderJobs(e: JobEnv, row: JobRow,
  client: string, at: string, zone: string): Promise<JobRan[]> {
  const p = e.ports.socialOrders;
  if (!p) return [];
  const out: JobRan[] = [];
  await readLeftOver(e, p, client, at);
  for (const order of await p.orders(client)) {
    const rec = await e.records.get<Kept>(COLLECTION,
      `${client}/${order}`) ?? { step: "start", since: at, pieces: [] };
    await one({ e, p, row, client, order, at, zone, rec, out,
      regulated: true, window: "never", hours: null, unread: true })
      .catch((x) => out.push(
      jobFailed(`social-order:${order}`, client, at, x)));
  }
  await watchUnsent(e.records, client, at);
  return out;
}
