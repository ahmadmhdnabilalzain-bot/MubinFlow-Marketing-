// The release gate as the host wires it (round 48 GATE1, round 51):
// the model session the host runs agents on, and the finder that
// reads an action's words from the store. With no words found, an
// action that carries Arabic is held (the default fails closed).
import type { MarketingAction } from "@payroll/contract";
import type {
  GatePiece, MarketingGateConfig, MarketingStore,
} from "@payroll/marketing/marketing";
import { marketingStoreTalks } from "@payroll/marketing/marketing";
import { panelRuler } from "@payroll/marketing-reader-panel";
import { asIntake, type ModelSession } from "@payroll/marketing-runner";

const ID = /^[A-Za-z0-9_.:-]+$/;

/** The words of a stored body: a post's, a reply's, or none. */
export function wordsOf(body: unknown): string[] {
  const b = body as { words?: unknown; subject?: unknown } | null;
  // a send's subject line is read with its words
  return [b?.subject, b?.words].flatMap((w) => typeof w === "string"
    ? w.split(/\r?\n/).filter((l) => l.trim() !== "") : []);
}

async function bodyOf(s: Pick<MarketingStore, "get">,
  a: MarketingAction): Promise<unknown> {
  const own = a.payload.type === "post" ? "post" : "payload";
  if (!ID.test(a.payload.ref)) return null;
  const got = await (s.get as (c: string, k: string, i: string) =>
    Promise<{ ok: boolean; record?: { body?: unknown } }>)(
    a.client, own, a.payload.ref);
  if (!got.ok) return null;
  return own === "post" ? got.record : got.record?.body;
}

/** Finds the piece an action carries: its words, and who they are
 * for. Null when no words are stored (the gate then holds Arabic). */
export function pieceFinder(s: Pick<MarketingStore, "get">):
NonNullable<MarketingGateConfig["pieceOf"]> {
  return async (a): Promise<Omit<GatePiece, "client"> | null> => {
    const lines = wordsOf(await bodyOf(s, a));
    if (lines.length === 0) return null;
    const channel = a.platform ?? a.classId;
    return { id: a.id, kind: "text", lines,
      audience: `the client's audience on ${channel}`, channel,
      intent: `A ${a.classId} for the client to approve` };
  };
}

/** The gate's seats read in the client's own intake job. */
export const gateSeat = <T>(client: string, work: () => T): T =>
  asIntake({ client, step: "release-gate", role: "quality-reviewer" },
    work);

/** The gate config of a host: its session, its model, its finder. */
export function hostGate(o: { session: ModelSession; model: string;
  store: MarketingStore; now?: () => Date }): MarketingGateConfig {
  return { ports: { session: o.session, model: o.model,
    ruler: panelRuler(o.session, o.model), under: gateSeat,
    ...(o.now ? { now: o.now } : {}) },
  talksOf: (client, of) => marketingStoreTalks(o.store, client, of, o.now),
  pieceOf: pieceFinder(o.store) };
}
