// The release gate as the host wires it (round 48 GATE1, round 51):
// the model session the host runs agents on, and the finder that
// reads an action's words from the store. With no words found, an
// action that carries Arabic is held (the default fails closed).
import type { MarketingAction } from "@payroll/contract";
import type {
  GatePiece, MarketingGateConfig, MarketingStore,
} from "@payroll/marketing/marketing";
import {
  marketingActionBody, marketingActionJob, marketingGateSeen,
  marketingStoreTalks, marketingWordsIn,
} from "@payroll/marketing/marketing";
import { panelRuler } from "@payroll/marketing-reader-panel";
import type { ModelSession } from "@payroll/marketing-runner";

const ID = /^[A-Za-z0-9_.:-]+$/;

/** Finds the piece an action carries: its words, and who they are
 * for. Null when no words are stored (the gate then holds Arabic). */
export function pieceFinder(s: Pick<MarketingStore, "get" | "list">):
NonNullable<MarketingGateConfig["pieceOf"]> {
  return async (a): Promise<Omit<GatePiece, "client"> | null> => {
    const lines = marketingWordsIn(await marketingActionBody(s, a));
    if (lines.length === 0) return null;
    const job = await marketingActionJob(s as never, a);
    const channel = a.platform ?? a.classId;
    return { id: a.id, kind: "text", lines, ...(job ? { job } : {}),
      audience: `the client's audience on ${channel}`, channel,
      intent: `A ${a.classId} for the client to approve` };
  };
}

/** The gate config of a host: its session, its model, its finder. */
export function hostGate(o: { session: ModelSession; model: string;
  store: MarketingStore; now?: () => Date }): MarketingGateConfig {
  return { ports: { session: o.session, model: o.model,
    ruler: panelRuler(o.session, o.model),
    ...(o.now ? { now: o.now } : {}) },
  talksOf: (client, of) => marketingStoreTalks(o.store, client, of, o.now),
  seen: (client, id) => marketingGateSeen(o.store, client, id),
  pieceOf: pieceFinder(o.store) };
}
