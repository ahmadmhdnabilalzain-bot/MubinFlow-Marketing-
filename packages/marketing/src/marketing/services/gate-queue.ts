// The gate on the release path: before a release is stored, each
// action's piece is read by the automated checks, the result is kept
// on record, and a piece that did not pass is not released. It runs
// outside the release transaction, because it calls a model.
import type { MarketingAction } from "@payroll/contract";
import type {
  MarketingSeen, MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import { GATE_NO_MODEL, marketingGate } from "./gate";
import type { MarketingGateRecord } from "./gate-record";
import type { GatePiece, GatePorts, GateResult } from "./gate-types";
import { marketingShown } from "./standing-row";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";

/** How the queue gates: the model ports, and how an action's piece
 * is found. Without a finder, an action carrying Arabic is held. */
export type MarketingGateConfig = {
  ports: GatePorts;
  pieceOf?: (a: MarketingAction) =>
    Promise<Omit<GatePiece, "client"> | null>;
  /** What the ruler reads of the piece action `id` carries. */
  seen?: (client: string, id: string) => Promise<MarketingSeen>;
  /** A client's talks, kept so a stopped run takes them up. */
  talksOf?: (client: string,
    of?: { jobNumber?: string; order?: string }) => MarketingTalkShelf;
};

/** How the reason of a check that did not run opens (gate-arabic.ts). */
const GATE_UNRUN = "held: a check could not be run: ";

export const GATE_NO_FINDER = "held: the piece's words are not reachable";

async function resultOf(a: MarketingAction, g: MarketingGateConfig):
  Promise<{ r: GateResult; order?: string | undefined;
    unrun?: boolean } | null> {
  const found = g.pieceOf ? await g.pieceOf(a) : null;
  const piece = found && { ...found, client: a.client };
  const unrun = (why: string): GateResult => ({ piece: a.id,
    status: "held", held: why, records: [], lines: [] });
  if (piece) {
    const { ruler } = g.ports;
    let threw = false;
    const r = await marketingGate(piece, { ...g.ports,
      ...(ruler && g.seen ? { ruler: { ...ruler,
        seen: () => g.seen!(a.client, a.id) } } : {}),
      ...(g.talksOf ? { talks: g.talksOf(a.client, {
        ...(piece.job ? { jobNumber: piece.job } : {}),
        ...(piece.order ? { order: piece.order } : {}) }) } : {}) })
      .catch((e: unknown) => {
        threw = true;
        return unrun(GATE_UNRUN + (e instanceof Error ? e.message
          : String(e)));
      });
    return { r, order: piece.order ?? piece.job,
      unrun: threw || r.held?.startsWith(GATE_UNRUN) === true };
  }
  if (!a.carriesArabic) return null;
  return { r: { piece: a.id, status: "held", held: GATE_NO_FINDER,
    records: [], lines: [] } };
}

async function keep(s: Pick<MarketingStore, "get" | "create" | "replace">,
  client: string, a: MarketingAction, r: GateResult, at: string) {
  const rec: MarketingGateRecord = { id: a.id, client, status: r.status,
    at, records: r.records,
    ...(r.held ? { held: r.held } : {}),
    ...(r.clientNote ? { clientNote: r.clientNote } : {}) };
  const old = await s.get(client, "gate-result", a.id);
  // a kept yes outlives the next run of the checks (gate-kept.ts)
  const kept = old.ok ? (old.record as MarketingGateRecord).kept : undefined;
  if (old.ok) await s.replace(client, "gate-result",
    { ...rec, ...(kept ? { kept } : {}) }, old.version);
  else await s.create(client, "gate-result", rec);
}

/** A check that did not run is our fault: one team row for the piece,
 * closed by itself once the gate decides it. */
async function row(s: MarketingStore, client: string, id: string,
  r: GateResult, at: string, order: string | undefined) {
  const subject = `gate ${id}`;
  if (r.status !== "held" || r.held === GATE_NO_MODEL) {
    await marketingHeldOver(s, client, subject, "the gate decided", at);
    return;
  }
  await marketingHeldAlarm(s, client, subject,
    "your piece before it goes out", marketingShown(
      `The release gate holds action ${id}. ${r.held}`, 400), at, "run",
    "operations-manager", undefined, undefined, undefined, order);
}

/** Gates every action; returns the first reason one may not go. */
export async function marketingGateActions(
  s: MarketingStore, client: string,
  ids: readonly string[], g: MarketingGateConfig, now: string,
): Promise<{ ok: true } | { ok: false; message: string;
  /** The pieces held only because a check did not run, where no piece
   * was refused by one that did. */
  unrun?: string[] }> {
  let why: string | null = null;
  const unrun: string[] = [];
  let refused = false;
  for (const id of ids) {
    const got = await s.get(client, "action", id);
    if (!got.ok) continue; // the release step refuses it, with its own code
    const found = await resultOf(got.record, g);
    if (!found) continue;
    const { r, order } = found;
    if (found.unrun) unrun.push(id);
    else if (r.status !== "released") refused = true;
    await keep(s, client, got.record, r, now);
    await row(s, client, id, r, now, order);
    why ??= r.status === "released" ? null
      : r.status === "held" ? r.held! : r.clientNote!;
  }
  return why === null ? { ok: true } : { ok: false, message: why,
    ...(unrun.length && !refused ? { unrun } : {}) };
}
