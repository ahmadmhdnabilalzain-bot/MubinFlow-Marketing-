// The social content order as a job of the clock (LEDGER 4re, 4rp,
// 4rr, 4rs, 4ry, 4qp). Each tick it takes an order as far as it goes
// with nobody of ours in the loop: the brief read back and confirmed,
// payment (nothing is made before it), the first set made within the
// tick of payment, each piece judged by the senior seat before the
// client sees it, previewed to the client at once, one reminder after
// 24 hours, approved by 48 hours of silence, two revision rounds, and the
// package delivered when every piece is approved. The client's own
// steps wait for the client, with a message; the 30-day close is the
// scheduler's (it marks the record `closed`).
import { roundsOf } from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import { runSlot, type JobEnv, type JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { freeChange, hoursSince, reminderDue, silenceApproves }
  from "./social-order-rules";
import { socialLine, type Words } from "./social-order-lines";
import type {
  ClientAct, PieceState, SocialOrderPorts, SocialPiece, SocialRecord,
} from "./social-order-types";
import type { JobResult } from "./types";

export type { SocialRecord, SocialOrderPorts, SocialPiece, ClientAct };

const COLLECTION = "social-order";
const WINDOW = 48;

/** The order's record, with the story beside each piece (4ul). A story
 * is kept apart from the pieces the client approves: it is made from
 * its piece, so it needs no approval of its own and follows its
 * piece's words as the piece is revised. */
type Kept = SocialRecord & { stories?: SocialPiece[] };

/** Every piece is also shared as a story, made from the same piece:
 * its words and pictures, never a second making. A piece the maker
 * already made as a story has none beside it. */
export const storyOf = (p: SocialPiece): SocialPiece => ({
  id: `${p.id}-story`, kind: "story", platform: p.platform, day: p.day,
  caption: { ...p.caption }, files: [...p.files], standIn: p.standIn });

function keepStory(rec: Kept, p: SocialPiece) {
  if (p.kind === "story") return;
  const s = storyOf(p);
  rec.stories = [...(rec.stories ?? []).filter((x) => x.id !== s.id), s];
}

type Ctx = { e: JobEnv; p: SocialOrderPorts; row: JobRow; client: string;
  order: string; at: string; zone: string; rec: Kept;
  regulated: boolean; out: JobRan[] };

const tell = (c: Ctx, key: string, kind: string, w: Words,
  link?: string) => queueClientMessage(c.e, { client: c.client,
  key: `social/${c.order}/${key}`, kind, at: c.at, ...w,
  ...(link ? { link } : {}) });

const save = (c: Ctx) => c.e.records.put(COLLECTION,
  `${c.client}/${c.order}`, c.rec);
const slots = (p: PieceState) => ({ day: p.day, platform: p.platform });
const previewOf = (c: Ctx, p: PieceState) =>
  `/client/chat?piece=${c.order}/${p.id}`;

/** Shows a piece to the client: the preview mail, at once (4ry). */
async function show(c: Ctx, p: PieceState, line: "preview" | "revised") {
  p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
  const n = roundsOf(p.revised);
  await tell(c, `${p.id}/${line}${n > 1 ? `-${n}` : ""}/${p.stage}`,
    "preview", socialLine(line, { ...slots(p), hours: WINDOW }),
    previewOf(c, p));
}

/** The senior seat judges a piece before the client sees it; a piece
 * it returns is made again once with its reasons, then held. */
async function vetted(c: Ctx, piece: SocialPiece):
  Promise<SocialPiece | null> {
  let cur = piece;
  for (let tries = 0; tries < 2; tries++) {
    const a = await c.p.senior(c.client, c.order, cur);
    if (a.ok) return a.piece ?? cur;
    cur = await c.p.repair(c.client, c.order, cur, a.reasons);
  }
  const last = await c.p.senior(c.client, c.order, cur);
  return last.ok ? last.piece ?? cur : null;
}

async function makeFirstSet(c: Ctx, count: number): Promise<JobResult> {
  await tell(c, "making", "stage", socialLine("making", { count }));
  const made = await c.p.makeSet(c.client, c.order, count, c.at);
  if (!made.ok) return { ok: false, code: "failed", message: made.message };
  for (const m of made.pieces) {
    const v = await vetted(c, m);
    const p: PieceState = { ...(v ?? m), status: "held", stage: "first",
      reminded: false, revised: 0 };
    c.rec.pieces.push(p);
    if (v) keepStory(c.rec, p);
    if (v) await show(c, p, "preview");
    else await tell(c, `${p.id}/hold`, "stage", socialLine("hold",
      slots(p)));
  }
  c.rec.made = true;
  await save(c);
  return { ok: true };
}

const pieceOf = (c: Ctx, a: ClientAct) =>
  c.rec.pieces.find((x) => x.id === a.piece && x.status === "waiting");

async function takeAct(c: Ctx, a: ClientAct) {
  const p = pieceOf(c, a);
  if (p && a.kind === "approve") {
    p.status = "approved"; p.approvedBy = "client";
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
  await c.p.settle(c.client, c.order, a.id);
}

async function reviseDue(c: Ctx) {
  for (const p of c.rec.pieces.filter((x) => x.status === "revising")) {
    const next = await c.p.revise(c.client, c.order, p, p.request ?? "");
    Object.assign(p, next, { status: "waiting", stage: "final",
      revised: roundsOf(p.revised) + 1 });
    keepStory(c.rec, p);
    await show(c, p, "revised");
  }
}

async function watchSilence(c: Ctx) {
  for (const p of c.rec.pieces) {
    const v = silenceApproves(p, c.regulated, c.at);
    if (v) {
      p.status = "approved"; p.approvedBy = "silence";
      await tell(c, `${p.id}/silence/${p.stage}`, "stage",
        socialLine("silence", { ...slots(p), hours: v.window }));
    } else if (reminderDue(p, c.at)) {
      p.reminded = true;
      await tell(c, `${p.id}/reminder/${p.stage}`, "reminder",
        socialLine("reminder", { ...slots(p), left: Math.max(1, Math.round(
          WINDOW - hoursSince(p.shownAt!, c.at))) }), previewOf(c, p));
    }
  }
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

async function one(c: Ctx) {
  const f = await c.p.facts(c.client, c.order);
  c.regulated = f.regulated;
  if (c.rec.closed || c.rec.done) return;
  if (!f.briefConfirmed) return waitsOnClient(c, "intake");
  // 4re: nothing is made, and no paid call is made, before payment
  if (!f.paid) return waitsOnClient(c, "payment");
  if (!c.rec.made) {
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:make`,
      `social-order:${c.order}`, c.at, c.zone,
      () => makeFirstSet(c, f.count));
    if (ran) c.out.push(ran);
    if (!c.rec.made) return;
  }
  for (const a of await c.p.acts(c.client, c.order)) await takeAct(c, a);
  await reviseDue(c);
  await watchSilence(c);
  await save(c);
  const all = c.rec.pieces;
  if (all.length > 0 && all.every((x) => x.status === "approved")
    && !c.rec.delivered) {
    const ran = await runSlot(c.e, c.row, c.client, `${c.order}:deliver`,
      `social-order:${c.order}`, c.at, c.zone, () => deliverAll(c));
    if (ran) c.out.push(ran);
  }
}

/** Takes each social order of a client forward as far as it goes. */
export async function socialOrderJobs(e: JobEnv, row: JobRow,
  client: string, at: string, zone: string): Promise<JobRan[]> {
  const p = e.ports.socialOrders;
  if (!p) return [];
  const out: JobRan[] = [];
  for (const order of await p.orders(client)) {
    const rec = await e.records.get<Kept>(COLLECTION,
      `${client}/${order}`) ?? { step: "start", since: at, pieces: [] };
    await one({ e, p, row, client, order, at, zone, rec, out,
      regulated: true });
  }
  return out;
}
