// The release gate as the host wires it (round 48 GATE1, round 51):
// the model session the host runs agents on, and the finder that
// reads an action's words from the store. With no words found, an
// action that carries Arabic is held (the default fails closed).
import type { MarketingAction } from "@payroll/contract";
import type {
  GatePiece, MarketingGateConfig, MarketingStore,
} from "@payroll/marketing/marketing";
import { marketingStoreTalks } from "@payroll/marketing/marketing";
import { gateSeat } from "./gate-seat";
import { panelRuler } from "@payroll/marketing-reader-panel";
import type { ModelSession } from "@payroll/marketing-runner";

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

/** The job a post was made in, from the documents it names, and that
 * job's order; nothing where they name none, or more than one. */
async function madeIn(s: Pick<MarketingStore, "get" | "list">,
  client: string, body: unknown) {
  const refs = (body as { builtFrom?: { artifact: string;
    version: number }[] } | null)?.builtFrom ?? [];
  if (refs.length === 0) return {};
  const docs = await s.list(client, "document", (d) => refs.some((r) =>
    d.envelope.artifact === r.artifact
    && d.envelope.version === r.version));
  const jobs = [...new Set((docs.ok ? docs.records : [])
    .flatMap((d) => d.record.jobNumber ?? []))];
  if (jobs.length !== 1) return {};
  const job = await s.get(client, "job", jobs[0]!);
  const order = job.ok ? job.record.order : undefined;
  return { job: jobs[0]!, ...(order ? { order } : {}) };
}

/** Finds the piece an action carries: its words, who they are for and
 * where they were made. Null when no words are stored (the gate then
 * holds Arabic). */
export function pieceFinder(s: Pick<MarketingStore, "get" | "list">):
NonNullable<MarketingGateConfig["pieceOf"]> {
  return async (a): Promise<Omit<GatePiece, "client"> | null> => {
    const body = await bodyOf(s, a);
    const lines = wordsOf(body);
    if (lines.length === 0) return null;
    const channel = a.platform ?? a.classId;
    return { id: a.id, kind: "text", lines,
      audience: `the client's audience on ${channel}`, channel,
      intent: `A ${a.classId} for the client to approve`,
      ...await madeIn(s, a.client, body) };
  };
}

/** The gate config of a host: its session, its model, its finder. */
export function hostGate(o: { session: ModelSession; model: string;
  store: MarketingStore; now?: () => Date }): MarketingGateConfig {
  return { ports: { session: o.session, model: o.model,
    ruler: panelRuler(o.session, o.model), under: gateSeat(o.store),
    ...(o.now ? { now: o.now } : {}) },
  talksOf: (client, of) => marketingStoreTalks(o.store, client, of, o.now),
  pieceOf: pieceFinder(o.store) };
}
