// The release gate as the host wires it (round 48 GATE1, round 51):
// the model session the host runs agents on, and the finder that
// reads an action's words from the store. With no words found, an
// action that carries Arabic is held (the default fails closed).
import type { MarketingAction } from "@payroll/contract";
import type {
  GatePiece, MarketingGateConfig, MarketingStore,
} from "@payroll/marketing/marketing";
import {
  marketingActionBody, marketingGateSeen, marketingStoreTalks,
  marketingWordsIn,
} from "@payroll/marketing/marketing";
import { gateSeat } from "./gate-seat";
import { panelRuler } from "@payroll/marketing-reader-panel";
import type { ModelSession } from "@payroll/marketing-runner";

/** The job a piece was made in: the one its action or post names, else
 * the one job that holds every document it names; with that job's order.
 * A post two jobs could have made is unplaced; documents of no job place
 * it nowhere. */
async function madeIn(s: Pick<MarketingStore, "get" | "list">,
  client: string, body: unknown, named?: string) {
  const post = body as { jobNumber?: string; builtFrom?: {
    artifact: string; version: number }[] } | null;
  let job = named ?? post?.jobNumber;
  if (!job) {
    const refs = post?.builtFrom ?? [];
    const docs = await s.list(client, "document", (d) => !!d.jobNumber);
    const all = docs.ok ? docs.records.map((d) => d.record) : [];
    const jobs = [...new Set(all.map((d) => d.jobNumber!))];
    const held = (j: string, r: { artifact: string; version: number }) =>
      all.some((d) => d.jobNumber === j && d.envelope.version === r.version
        && d.envelope.artifact === r.artifact);
    const any = jobs.filter((j) => refs.some((r) => held(j, r)));
    const whole = any.filter((j) => refs.every((r) => held(j, r)));
    const fits = whole.length ? whole : any;
    if (fits.length > 1) return { unplaced: true as const };
    job = fits[0];
  }
  if (!job) return {};
  const got = await s.get(client, "job", job);
  const order = got.ok ? got.record.order : undefined;
  return { job, ...(order ? { order } : {}) };
}

/** Finds the piece an action carries: its words, who they are for and
 * where they were made. Null when no words are stored (the gate then
 * holds Arabic). */
export function pieceFinder(s: Pick<MarketingStore, "get" | "list">):
NonNullable<MarketingGateConfig["pieceOf"]> {
  return async (a): Promise<Omit<GatePiece, "client"> | null> => {
    const body = await marketingActionBody(s, a);
    const lines = marketingWordsIn(body);
    if (lines.length === 0) return null;
    const channel = a.platform ?? a.classId;
    return { id: a.id, kind: "text", lines,
      audience: `the client's audience on ${channel}`, channel,
      intent: `A ${a.classId} for the client to approve`,
      ...await madeIn(s, a.client, body, a.jobNumber) };
  };
}

/** The gate config of a host: its session, its model, its finder. */
export function hostGate(o: { session: ModelSession; model: string;
  store: MarketingStore; now?: () => Date }): MarketingGateConfig {
  return { ports: { session: o.session, model: o.model,
    ruler: panelRuler(o.session, o.model), under: gateSeat(o.store),
    ...(o.now ? { now: o.now } : {}) },
  talksOf: (client, of) => marketingStoreTalks(o.store, client, of, o.now),
  seen: (client, id) => marketingGateSeen(o.store, client, id),
  pieceOf: pieceFinder(o.store) };
}
