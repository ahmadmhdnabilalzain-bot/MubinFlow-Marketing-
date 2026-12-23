import { roundsOf } from "@payroll/engine/marketing";
import { isOwnOrder } from "./own-order";
import { jobFailed, runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { rulesOf } from "./silence";
import { isSocialClosed } from "./social-order-close";
import { oneAtATime } from "./social-order-turn";
import {
  keepStory, previewOf, save, show, slots, storyOf, tell, WINDOW,
  type Ctx, type Kept,
} from "./social-order-ctx";
import {
  carry, checkFiles, makeFirstSet, plain, releaseHeld, takeUp, vetted,
} from "./social-order-make";
import { buyerSettled } from "./social-order-buyer";
import { directionSettled } from "./social-direction";
import { noted, readLeftOver } from "./social-order-comments";
import { checkMade, makeNextPiece, makeScripted } from "./social-one-by-one";
import {
  makeApproved, reopenScript, takeScriptAct, takeScriptComment, watchScripts,
  watchVideos,
} from "./social-script";
import { freeChange, hoursSince, reminderDue, silenceApproves }
  from "./social-order-rules";
import { socialLine } from "./social-order-lines";
import {
  monthSilence, moveLate, showMonth, startMaking, watchWindow,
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

async function takeAct(c: Ctx, a: ClientAct) {
  if (a.kind === "team-release") {
    const held = c.rec.pieces.find((x) => x.id === a.piece && x.blocked);
    if (held) await takeUp(c, held, a.by);
    return taken(c, a);
  }
  if (a.kind === "script-approve" || a.kind === "script-edit") {
    await takeScriptAct(c, a);
    return taken(c, a);
  }
  // a comment is read for what it teaches before anything is changed
  const read = a.kind === "comment"
    ? await noted(c, a, a.piece, a.text) : undefined;
  // a comment on a script still open revises it; it stays open
  if (a.kind === "comment" && await takeScriptComment(c, a)) {
    return taken(c, a);
  }
  const p = c.rec.pieces.find((x) => x.id === a.piece
    && x.status === "waiting");
  if (!p) await busy(c, a);
  if (p && a.kind === "approve") {
    p.status = "approved"; p.approvedBy = "client";
    p.approvedAt = c.at;
  } else if (p && a.kind === "comment" && read?.changesPiece === false) {
    // a question only: answered in words, and no round is used
  } else if (p && a.kind === "comment") {
    const d = freeChange(c.rec.pieces, p, a.text);
    if (d.ok) {
      p.status = "revising"; p.request = a.text;
      const n = roundsOf(p.revised);
      await tell(c, `${p.id}/revising${n > 0 ? `-${n + 1}` : ""}`, "stage",
        socialLine("revising", slots(p)));
    } else {
      await tell(c, `${p.id}/revision-used`, "stage",
        socialLine("revision-used"));
    }
  }
  await taken(c, a);
}

/** What the act did is kept before the act is marked as taken, so a
 * later failure in the tick never loses the client's word. */
async function taken(c: Ctx, a: ClientAct) {
  await save(c);
  await c.p.settle(c.client, c.order, a.id);
}

async function reviseOne(c: Ctx, p: PieceState) {
  const { rescript, ...next } = await c.p.revise(c.client, c.order, p,
    p.request ?? "");
  if (rescript) {
    await reopenScript(c, Object.assign(p, next), rescript);
    return;
  }
  // a changed piece is read by the senior seat like a new one; one that
  // does not pass is made again by the slot, and never shown
  const v = await vetted(c, { ...plain({ ...p, ...next }),
    ...(p.request ? { request: p.request } : {}),
    revised: roundsOf(p.revised) });
  if (!("piece" in v)) throw new Error(`the change to ${p.id} did not `
    + `pass our own review: ${v.reasons.join("; ")}`);
  delete p.left;
  Object.assign(p, next, v.piece, { status: "waiting", stage: "final",
    revised: roundsOf(p.revised) + 1 });
  keepStory(c.rec, p);
  await show(c, p, "revised");
}

/** A change is a paid job of its own: the comment is kept first, a
 * failure is tried again after a wait, and the third tells the client. */
async function reviseDue(c: Ctx) {
  for (const p of c.rec.pieces.filter((x) => x.status === "revising")) {
    await save(c);
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:revise`,
      `social-order:${c.order}:revise:${p.id}:${roundsOf(p.revised)}`, c.at,
      c.zone, async () => {
        await reviseOne(c, p);
        await save(c);
        return { ok: true };
      });
    if (ran) c.out.push(ran);
  }
}

/** Silence: a piece shown with the month is spoken of once for the
 * whole month; any other piece keeps its own words (4ry, 4wm). */
async function watchSilence(c: Ctx) {
  const at = c.rec.making?.shownAt;
  const due = { remind: [] as PieceState[], approved: [] as PieceState[] };
  for (const p of c.rec.pieces) {
    const v = silenceApproves(p, c.regulated, c.at, c.window);
    const month = p.shownAt === at && p.stage === "first";
    if (v) {
      p.status = "approved"; p.approvedBy = "silence";
      p.approvedAt = c.at;
      if (month) due.approved.push(p);
      else await tell(c, `${p.id}/silence/${p.stage}`, "stage",
        socialLine("silence", { ...slots(p), hours: v.window }));
    } else if (reminderDue(p, c.at)) {
      p.reminded = true;
      if (month) due.remind.push(p);
      else await tell(c, `${p.id}/reminder/${p.stage}`, "reminder",
        socialLine("reminder", { ...slots(p), left: Math.max(1, Math.round(
          WINDOW - hoursSince(p.shownAt!, c.at))) }), previewOf(c, p));
    }
  }
  await monthSilence(c, due);
}

async function deliverAll(c: Ctx): Promise<JobResult> {
  const r = await c.p.deliver(c.client, c.order,
    [...c.rec.pieces, ...c.rec.stories ?? []], c.at);
  if (!r.ok) return { ok: false, code: "failed", message: r.message };
  c.rec.delivered = true; c.rec.done = true; c.rec.step = "done";
  await c.e.records.put("social-delivery", `${c.client}/${c.order}`, {
    client: c.client, order: c.order, name: `${c.order}-content.zip`,
    ref: r.ref, sha256: r.sha256, bytes: r.bytes ?? 0, at: c.at });
  await tell(c, "delivery", "stage", socialLine("delivery"),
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
  c.window = (await rulesOf(c.e.records, c.client, c.e.host.ports))
    .silenceHours;
  if (c.rec.closed || c.rec.done
    || await isSocialClosed(c.e.records, c.client, c.order)) return;
  if (!f.briefConfirmed) return waitsOnClient(c, "intake");
  // 4re: nothing is made, and no paid call is made, before payment
  if (!f.paid && !(f.ownOrder && isOwnOrder(c.order))) {
    return waitsOnClient(c, "payment");
  }
  // dated only when it happens on this tick, never for the past
  const was = allApproved(c);
  await paidOn(c);
  if (!await buyerSettled(c, f.away === true)) return save(c);
  if (!await directionSettled(c)) return save(c);
  if (f.oneByOne) return oneByOne(c, f, was);
  await startMaking(c, f);
  if (!c.rec.made) {
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:make`,
      `social-order:${c.order}`, c.at, c.zone,
      () => makeFirstSet(c, f));
    if (ran) c.out.push(ran);
    if (!c.rec.made) return;
  }
  // the client's word is read first: no piece's fault can hold it back
  for (const a of await c.p.acts(c.client, c.order)) await takeAct(c, a);
  await checkFiles(c);
  await releaseHeld(c);
  // a piece made whose check never ended is checked again
  await checkMade(c, carry);
  await watchWindow(c);
  await showMonth(c);
  // a script nobody answered counts as approved at its deadline; a
  // video is made from its approved script, never before (4xa)
  await watchScripts(c);
  await makeApproved(c, carry);
  await watchVideos(c);
  // closed while this tick worked: nothing more is shown or sent
  if (await isSocialClosed(c.e.records, c.client, c.order)) return save(c);
  await showMonth(c);
  await reviseDue(c);
  await watchSilence(c);
  await moveLate(c);
  await finish(c, was, allApproved(c));
}

/** The owner's test order (4wr): one piece, then the owner's word.
 * No month window, no silence, no slot moves. */
async function oneByOne(c: Ctx, f: SocialFacts, was: boolean) {
  for (const a of await c.p.acts(c.client, c.order)) await takeAct(c, a);
  await checkFiles(c);
  await releaseHeld(c);
  await checkMade(c);
  await makeScripted(c);
  await reviseDue(c);
  await makeNextPiece(c, f);
  await finish(c, was,
    c.rec.pieces.length >= f.count && allApproved(c));
}

/** Keeps the tick's work; delivers once every piece is approved. */
async function finish(c: Ctx, was: boolean, complete: boolean) {
  if (!was && complete) c.rec.allApprovedAt ??= c.at;
  await save(c);
  if (complete && !c.rec.delivered && !c.rec.closed) {
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:deliver`,
      `social-order:${c.order}`, c.at, c.zone, () => deliverAll(c), true);
    if (ran) c.out.push(ran);
  }
}

/** Takes each social order of a client forward as far as it goes. */
export async function socialOrderJobs(e: JobEnv, row: JobRow,
  client: string, at: string, zone: string): Promise<JobRan[]> {
  const p = e.ports.socialOrders;
  if (!p) return [];
  const out: JobRan[] = [];
  await readLeftOver(e, p, client, at);
  for (const order of await p.orders(client)) await oneAtATime(e,
    `${client}/${order}`, async () => {
    const rec = await e.records.get<Kept>(COLLECTION,
      `${client}/${order}`) ?? { step: "start", since: at, pieces: [] };
    await one({ e, p, row, client, order, at, zone, rec, out,
      regulated: true, window: "never" }).catch((x) => out.push(
      jobFailed(`social-order:${order}`, client, at, x)));
  });
  return out;
}
