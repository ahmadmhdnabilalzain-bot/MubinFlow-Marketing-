// One entry of a person's queue: what was prepared, why it waits and
// until when. It is a view, built from the engine's answers and the
// stored records; nothing here is stored.
import type {
  MarketingAction, MarketingArtifactId, MarketingReleasePerson,
} from "@payroll/contract";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** The words that say why an entry waits. */
export type MarketingWhy = {
  code: string; message: string;
  flags: readonly { id: string; raisedAt: string }[];
};

/** One thing waiting for a person. Words in `prepared` that came from
 * outside are data. */
export type MarketingQueueEntry = {
  client: string;
  kind: "action" | "document" | "blocked-task";
  id: string;
  for: MarketingReleasePerson;
  canAct: boolean;
  prepared: Record<string, unknown>;
  why: MarketingWhy;
  until: string | null;
};

type Reads = Pick<MarketingStoreOps, "get">;

/** The payload as stored: the record the action's reference names,
 * where the contract keeps one (a post, a campaign, an audience). */
async function payloadRecord(r: Reads, a: MarketingAction) {
  const from = ({ post: "post", campaign: "campaign-spec",
    audience: "audience-spec" } as Record<string, string>)[a.payload.type];
  if (from === undefined) return null;
  const got = await (r.get as (c: string, k: string, i: string) =>
  Promise<{ ok: boolean; record?: unknown }>)(a.client, from, a.payload.ref);
  return got.ok ? got.record ?? null : null;
}

/** The entry of a stored action that waits for one kind of person. */
export async function marketingActionEntry(r: Reads, a: MarketingAction, p: {
  person: MarketingReleasePerson; canAct: boolean; why: MarketingWhy;
}): Promise<MarketingQueueEntry> {
  const named = MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId);
  return { client: a.client, kind: "action", id: a.id, for: p.person,
    canAct: p.canAct, why: p.why, until: a.notAfter ?? a.dueAt,
    prepared: { classId: a.classId, class: named?.what ?? null,
      agent: a.agent, payload: a.payload, platform: a.platform ?? null,
      item: a.item ?? null, amount: a.amount ?? null, dueAt: a.dueAt,
      notAfter: a.notAfter ?? null, state: a.state,
      payloadRecord: await payloadRecord(r, a) } };
}

/** The entry of a document step that waits for the client. */
export function marketingDocumentEntry(client: string, s: MarketingStep,
  canAct: boolean, held: { status: string; body: unknown } | null):
  MarketingQueueEntry {
  const id = `${s.artifact}/${s.version}`;
  return { client, kind: "document", id, for: "client", canAct,
    until: null, why: { code: s.kind, flags: [], message: s.standing
      ? `Waits for the client's release, covered by ${s.standing}.`
      : `Waits for the client: ${s.kind}.` },
    prepared: { artifact: s.artifact as MarketingArtifactId,
      version: s.version, move: s.kind, screen: s.screen ?? null,
      period: s.period ?? null, document: held } };
}

/** The entry of a task an agent could not finish; the operator reads it. */
export function marketingTaskEntry(client: string, t: {
  id: string; agent: string; artifact: string; period: string;
}, canAct: boolean): MarketingQueueEntry {
  return { client, kind: "blocked-task", id: t.id, for: "operator",
    canAct, until: null, why: { code: "waiting-for-person", flags: [],
      message: "An agent's task waits for a person." },
    prepared: { agent: t.agent, artifact: t.artifact, period: t.period } };
}
