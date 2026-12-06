// Where flags live. A flag is one queue item that holds one flag, made
// once under an id taken from the client, the subject and the item. No
// function here removes or replaces one. Only an item of exactly that
// shape is a flag; one that has the key and not the shape is a fault,
// and a fault is never read as "no flag".
import { createHash } from "node:crypto";
import { MARKETING_NEVER, type MarketingNeverId } from "@payroll/contract";
import {
  marketingFlagEvidenceOk, marketingFlagPerson, MARKETING_REPLY_CLASSES,
  type MarketingRaise, type MarketingReplyClass,
} from "@payroll/engine/marketing";
import type { MarketingAudit, MarketingStoreOps } from "../ports";

/** A flag as read back: what, when, why, and whose it is to decide. */
export type MarketingStoredFlag = {
  id: MarketingNeverId; raisedAt: string; evidence: string;
  person: "client" | "operator" | "no-one"; item: string;
};

/** A UUID-shaped id made from parts: the same parts, the same id. */
export function marketingFlagKey(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("\u0000")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The id of the queue item that holds a flag. */
export const marketingFlagItemId = (
  client: string, subject: string, id: string,
) => marketingFlagKey(client, "flag", subject, id);

const SHAPE = /^flag: ([a-z0-9-]+) \(([a-z0-9=\- ]+)\)$/;
type Record = { id: string; client: string; for: string; state: string;
  prepared: { summary: string; documents: unknown[]; actions: string[] };
  flags: { id: string; raisedAt: string }[]; createdAt: string };

/** The flag a queue item holds, or null when it is not one of ours. */
function parseFlag(client: string, subject: string, id: MarketingNeverId,
  r: Record): MarketingStoredFlag | null {
  const person = marketingFlagPerson(id);
  const m = SHAPE.exec(r.prepared.summary);
  const f = r.flags[0];
  const ok = r.id === marketingFlagItemId(client, subject, id)
    && r.client === client && r.flags.length === 1 && f?.id === id
    && r.prepared.actions.length === 1 && r.prepared.actions[0] === subject
    && r.prepared.documents.length === 0 && m !== null && m[1] === id
    && marketingFlagEvidenceOk(m[2])
    && r.for === (person === "client" ? "client" : "operator");
  return ok && f && m ? { id, raisedAt: f.raisedAt, evidence: m[2] as string,
    person, item: r.id } : null;
}

type Done = { ok: true; flag: MarketingStoredFlag; created: boolean }
  | { ok: false; message: string; unreadable?: true };

/** Stores a flag once. A flag already stored is returned unchanged; an
 * item under its key that is not a flag is a fault. */
export async function marketingStoreFlag(
  store: Pick<MarketingStoreOps, "create" | "get">,
  client: string, subject: string, raise: MarketingRaise, now: string,
): Promise<Done> {
  if (!marketingFlagEvidenceOk(raise.evidence)) {
    return { ok: false, message: "the evidence is not of the fixed words" };
  }
  const item = marketingFlagItemId(client, subject, raise.id);
  const person = marketingFlagPerson(raise.id);
  const made = await store.create(client, "queue-item", {
    id: item, client, for: person === "client" ? "client" : "operator",
    prepared: { summary: `flag: ${raise.id} (${raise.evidence})`,
      documents: [], actions: [subject] },
    flags: [{ id: raise.id, raisedAt: now }], state: "waiting",
    createdAt: now,
  });
  if (made.ok) {
    return { ok: true, created: true, flag: { id: raise.id, raisedAt: now,
      evidence: raise.evidence, person, item } };
  }
  if (made.code !== "exists") return { ok: false, message: made.message };
  const was = await store.get(client, "queue-item", item);
  const held = was.ok ? parseFlag(client, subject, raise.id, was.record)
    : null;
  return held ? { ok: true, created: false, flag: held }
    : { ok: false, message: "a flag's item cannot be read",
      unreadable: true };
}

/** What reading the flags came to. */
export type MarketingFlagRead =
  | { ok: true; flags: MarketingStoredFlag[] } | { ok: false };

async function audited(audit: Pick<MarketingAudit, "list">, client: string,
  subjects: readonly string[]): Promise<Set<string> | null> {
  const r = await audit.list(client);
  if (!r.ok) return null;
  return new Set(r.entries.filter((e) => e.kind === "action"
    && e.refersTo.length === 2 && subjects.includes(e.refersTo[0] as string))
    .map((e) => e.refersTo[1] as string));
}

/** Every flag standing against these subjects, oldest first. Any item
 * under a flag's key that is not a flag, any flag the audit trail names
 * that the Store lacks, and any read that fails: not readable. */
export async function marketingReadFlags(
  ports: { store: Pick<MarketingStoreOps, "get">;
    audit: Pick<MarketingAudit, "list"> },
  client: string, subjects: readonly string[],
): Promise<MarketingFlagRead> {
  const said = await audited(ports.audit, client, subjects);
  if (!said) return { ok: false };
  const out: MarketingStoredFlag[] = [];
  const found = new Set<string>();
  for (const subject of subjects) {
    for (const { id } of MARKETING_NEVER) {
      const item = marketingFlagItemId(client, subject, id);
      const r = await ports.store.get(client, "queue-item", item);
      if (!r.ok && r.code !== "not-found") return { ok: false };
      if (!r.ok) continue;
      const f = parseFlag(client, subject, id, r.record);
      if (!f) return { ok: false };
      found.add(item);
      out.push(f);
    }
  }
  const lost = [...said].some((k) => !found.has(k) && subjects.some(
    (s) => MARKETING_NEVER.some((n) => marketingFlagItemId(client, s,
      n.id) === k)));
  return lost ? { ok: false } : { ok: true, flags: out.sort((a, b) =>
    a.raisedAt.localeCompare(b.raisedAt) || a.id.localeCompare(b.id)) };
}

/** What was concluded the first time a comment was classified. */
export type MarketingMarker =
  | { kind: "none" } | { kind: "bad" }
  | { kind: "ok"; status: "ok" | "failed"; replyClass: MarketingReplyClass;
    textKey: string };

const MARK = /^text: (ok|failed) ([a-z-]+) ([0-9a-f-]{36})$/;
const markerId = (client: string, event: string) =>
  marketingFlagKey(client, "text", event);

/** Reads the classification record of a comment or message. */
export async function marketingReadMarker(
  store: Pick<MarketingStoreOps, "get">, client: string, event: string,
): Promise<MarketingMarker> {
  const r = await store.get(client, "queue-item", markerId(client, event));
  if (!r.ok) return r.code === "not-found" ? { kind: "none" }
    : { kind: "bad" };
  const m = MARK.exec(r.record.prepared.summary);
  const cls = m?.[2] as MarketingReplyClass | undefined;
  const sound = m && cls && MARKETING_REPLY_CLASSES.includes(cls)
    && r.record.prepared.actions.length === 1
    && r.record.prepared.actions[0] === event && r.record.flags.length === 0;
  return sound ? { kind: "ok", status: m[1] as "ok" | "failed",
    replyClass: cls, textKey: m[3] as string } : { kind: "bad" };
}

/** Writes the classification record once; says whether this call did. */
export async function marketingWriteMarker(
  store: Pick<MarketingStoreOps, "create">, client: string, event: string,
  m: { status: "ok" | "failed"; replyClass: MarketingReplyClass;
    textKey: string }, now: string,
): Promise<"created" | "exists" | "failed"> {
  const r = await store.create(client, "queue-item", {
    id: markerId(client, event), client, for: "client", state: "withdrawn",
    prepared: { summary: `text: ${m.status} ${m.replyClass} ${m.textKey}`,
      documents: [], actions: [event] }, flags: [], createdAt: now });
  return r.ok ? "created" : r.code === "exists" ? "exists" : "failed";
}
