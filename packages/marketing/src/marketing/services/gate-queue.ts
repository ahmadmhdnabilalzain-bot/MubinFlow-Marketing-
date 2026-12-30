// The gate on the release path: before a release is stored, each
// action's piece is read by the automated checks, the result is kept
// on record, and a piece that did not pass is not released. It runs
// outside the release transaction, because it calls a model.
import type { MarketingAction } from "@payroll/contract";
import type {
  MarketingSeen, MarketingTalkShelf,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import { marketingGate } from "./gate";
import type { MarketingGateRecord } from "./gate-record";
import type { GatePiece, GatePorts, GateResult } from "./gate-types";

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

export const GATE_NO_FINDER = "held: the piece's words are not reachable";

async function resultOf(a: MarketingAction, g: MarketingGateConfig):
  Promise<GateResult | null> {
  const found = g.pieceOf ? await g.pieceOf(a) : null;
  const piece = found && { ...found, client: a.client };
  if (piece) {
    const { ruler } = g.ports;
    return marketingGate(piece, { ...g.ports,
      ...(ruler && g.seen ? { ruler: { ...ruler,
        seen: () => g.seen!(a.client, a.id) } } : {}),
      ...(g.talksOf ? { talks: g.talksOf(a.client, {
        ...(piece.job ? { jobNumber: piece.job } : {}),
        ...(piece.order ? { order: piece.order } : {}) }) } : {}) });
  }
  if (!a.carriesArabic) return null;
  return { piece: a.id, status: "held", held: GATE_NO_FINDER,
    records: [], lines: [] };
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

/** Gates every action; returns the first reason one may not go. */
export async function marketingGateActions(
  s: Pick<MarketingStore, "get" | "create" | "replace">, client: string,
  ids: readonly string[], g: MarketingGateConfig, now: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  let why: string | null = null;
  for (const id of ids) {
    const got = await s.get(client, "action", id);
    if (!got.ok) continue; // the release step refuses it, with its own code
    const r = await resultOf(got.record, g);
    if (!r) continue;
    await keep(s, client, got.record, r, now);
    why ??= r.status === "released" ? null
      : r.status === "held" ? r.held! : r.clientNote!;
  }
  return why === null ? { ok: true } : { ok: false, message: why };
}
