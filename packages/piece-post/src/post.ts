// An approved piece to a scheduled post (LEDGER 4a, 4ez 11). Every
// refusal comes with its reason and nothing reaches a network first.
import { fingerprint } from "./fingerprint";
import { gulfInstant, gulfText } from "./gulf";
import type {
  Approval, Piece, PostResult, Refusal, ScheduleRequest, Seams, Slot,
} from "./types";
import { overLimit, wordsOf } from "./words";

const no = (code: Refusal, reason: string): PostResult =>
  ({ ok: false, code, reason });
const FILM = new Set(["reel", "motion"]);

/** Paid, the authorised user, and this exact file approved. */
async function mayPost(p: Piece, a: Approval | undefined, s: Seams,
  fp: string): Promise<PostResult | undefined> {
  if (!(await s.periodPaid(p.client, p.period))) {
    return no("unpaid", `the period ${p.period} is not paid`);
  }
  if (!a || a.client !== p.client || a.period !== p.period
    || a.pieceId !== p.spec.id) {
    return no("not-approved", `no approval for ${p.spec.id}`);
  }
  if (!(await s.authorised(p.client, a.by))) {
    return no("not-authorised", `${a.by} is not the client's `
      + "authorised user");
  }
  if (a.fingerprint !== fp) {
    return no("file-changed", `${p.spec.id} changed after approval`);
  }
  return undefined;
}

function coverFault(p: Piece, a: Approval): PostResult | undefined {
  const needed = FILM.has(p.spec.kind) || p.network === "youtube";
  if (!p.cover || p.cover.length === 0) {
    return needed
      ? no("no-cover", `${p.spec.id} has no cover file`) : undefined;
  }
  if (!a.coverFingerprint) {
    return no("not-approved", `the approval of ${p.spec.id} does not `
      + "cover its cover file");
  }
  if (a.coverFingerprint !== fingerprint(p.cover)) {
    return no("file-changed", `the cover of ${p.spec.id} changed `
      + "after approval");
  }
  return undefined;
}

function kindFault(p: Piece): PostResult | undefined {
  if (p.spec.kind === "story" && p.network !== "instagram") {
    return no("wrong-network", "a story goes to Instagram only");
  }
  return p.network === "youtube" && !FILM.has(p.spec.kind)
    ? no("wrong-network", "YouTube takes films only") : undefined;
}

function slotAt(slot: Slot, s: Seams): Date | PostResult {
  const at = gulfInstant(slot.date, slot.time);
  if (!at) return no("bad-slot", `slot ${slot.id} is not a Gulf date `
    + "and time");
  return at.getTime() <= s.now().getTime()
    ? no("slot-past", `slot ${slot.id} (${slot.date} ${slot.time} `
      + "Gulf) is in the past") : at;
}

/** Schedules one approved piece at its slot's Gulf time. */
export async function postPiece(piece: Piece, approval: Approval | undefined,
  slot: Slot, seams: Seams): Promise<PostResult> {
  const fp = fingerprint(piece.file);
  const refused = await mayPost(piece, approval, seams, fp)
    ?? kindFault(piece) ?? coverFault(piece, approval!);
  if (refused) return refused;
  const words = wordsOf(piece);
  const over = piece.spec.kind === "story" ? undefined
    : overLimit(piece.network, words);
  if (over) return no("caption-too-long", over);
  const at = slotAt(slot, seams);
  if (!(at instanceof Date)) return at;
  if (await seams.log.find(piece.client, piece.spec.id, piece.period,
    piece.network)) {
    return no("already-scheduled", `${piece.spec.id} is already scheduled`);
  }
  return schedule(piece, approval!, fp, words, at, seams);
}

async function schedule(p: Piece, a: Approval, fp: string,
  w: ReturnType<typeof wordsOf>, at: Date, s: Seams): Promise<PostResult> {
  const req: ScheduleRequest = {
    key: `${p.client}:${p.period}:${p.network}:${p.spec.id}`,
    network: p.network, kind: p.spec.kind, fingerprint: fp,
    coverFingerprint: p.cover ? fingerprint(p.cover) : null,
    caption: w.caption, title: w.title, hashtags: w.hashtags,
    altText: w.altText, publishAt: at.toISOString(),
    gulf: gulfText(at) };
  const r = await s.connector(p.network).schedule(req);
  if (!r.ok) return no("connector", r.reason);
  // Period and network come first, so a cut to 60 cannot drop them.
  const logId = `pub-${p.period}-${p.network}-${p.spec.id}`.slice(0, 60);
  const entry = { logId,
    client: p.client, period: p.period, pieceId: p.spec.id,
    network: p.network, state: "scheduled" as const,
    planned: req.gulf, published: null, address: null,
    scheduledId: r.scheduledId, fingerprint: fp, approvedBy: a.by,
    approvedAt: a.at };
  await s.log.write(entry);
  return { ok: true, entry };
}
