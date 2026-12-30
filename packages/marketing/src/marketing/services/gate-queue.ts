// The gate on the release path: before a release is stored, each
// action's piece is read by the automated checks, the result is kept
// on record, and a piece that did not pass is not released. It runs
// outside the release transaction, because it calls a model.
import type { MarketingAction } from "@payroll/contract";
import type { MarketingTalkShelf } from "@payroll/engine/marketing";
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
  /** A client's talks, kept so a stopped run takes them up. */
  talksOf?: (client: string,
    of?: { jobNumber?: string; order?: string }) => MarketingTalkShelf;
};

export const GATE_NO_FINDER = "held: the piece's words are not reachable";

async function resultOf(a: MarketingAction, g: MarketingGateConfig):
  Promise<{ r: GateResult; order?: string | undefined } | null> {
  const found = g.pieceOf ? await g.pieceOf(a) : null;
  const piece = found && { ...found, client: a.client };
  const unrun = (why: string): GateResult => ({ piece: a.id,
    status: "held", held: why, records: [], lines: [] });
  if (piece) {
    const r = await marketingGate(piece, { ...g.ports,
      ...(g.talksOf ? { talks: g.talksOf(a.client, {
        ...(piece.job ? { jobNumber: piece.job } : {}),
        ...(piece.order ? { order: piece.order } : {}) }) } : {}) })
      .catch((e: unknown) => unrun("held: a check could not be run: "
        + (e instanceof Error ? e.message : String(e))));
    return { r, order: piece.order ?? piece.job };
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
  if (old.ok) await s.replace(client, "gate-result", rec, old.version);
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
    undefined, undefined, undefined, undefined, order);
}

/** Gates every action; returns the first reason one may not go. */
export async function marketingGateActions(
  s: MarketingStore, client: string,
  ids: readonly string[], g: MarketingGateConfig, now: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  let why: string | null = null;
  for (const id of ids) {
    const got = await s.get(client, "action", id);
    if (!got.ok) continue; // the release step refuses it, with its own code
    const read = await resultOf(got.record, g);
    if (!read) continue;
    const { r, order } = read;
    await keep(s, client, got.record, r, now);
    await row(s, client, id, r, now, order);
    why ??= r.status === "released" ? null
      : r.status === "held" ? r.held! : r.clientNote!;
  }
  return why === null ? { ok: true } : { ok: false, message: why };
}
