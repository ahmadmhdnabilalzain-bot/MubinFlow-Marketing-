// Where flags live. A flag is the contract's `MarketingFlag` under its
// own key (client, subject, never id), made once. No function here
// removes or replaces one. Only a record that parses as a flag, under
// its own key, is a flag; one that has the key and does not parse is a
// fault, and a fault is never read as "no flag". The record of a first
// classification of a comment is kept here too, as an interim queue
// item (contract: missing).
import { createHash } from "node:crypto";
import {
  MARKETING_NEVER, MarketingFlag, marketingFlagId,
  type MarketingNeverId,
} from "@payroll/contract";
import {
  marketingFlagEvidenceOk, marketingFlagPerson, MARKETING_REPLY_CLASSES,
  type MarketingRaise, type MarketingReplyClass,
} from "@payroll/engine/marketing";
import type { MarketingAudit, MarketingStoreOps } from "../ports";

/** A UUID-shaped id made from parts: the same parts, the same id. */
export function marketingFlagKey(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("\u0000")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** What a flag is raised on: an action, or something that came in. */
export type MarketingSubject = { type: "action" | "incoming"; id: string };

/** A flag as read back: what, when, why, and whose it is to decide. */
export type MarketingStoredFlag = {
  id: MarketingNeverId; raisedAt: string; evidence: string;
  route: "rule" | "classification" | "host";
  person: "client" | "operator" | "no-one";
  /** The id of the stored flag record. */
  item: string;
};

/** The audit trail names a flag by an id of the trail's own shape. */
export const marketingFlagAuditKey = (client: string, flagId: string) =>
  marketingFlagKey(client, "flag-audit", flagId);

/** The flag a stored record holds, or null when it is not that flag. */
function parseFlag(client: string, subject: MarketingSubject,
  never: MarketingNeverId, raw: unknown): MarketingStoredFlag | null {
  const p = MarketingFlag.safeParse(raw);
  const f = p.success ? p.data : null;
  const ok = f && f.client === client && f.never === never
    && f.subject.type === subject.type && f.subject.id === subject.id
    && f.evidence.every((w) => marketingFlagEvidenceOk(w));
  return ok ? { id: never, raisedAt: f.raisedAt, route: f.route,
    evidence: f.evidence.join(" "), item: f.id,
    person: marketingFlagPerson(never) } : null;
}

type Done = { ok: true; flag: MarketingStoredFlag; created: boolean }
  | { ok: false; message: string; unreadable?: true };

/** Stores a flag once. A flag already stored is returned unchanged; a
 * record under its key that is not that flag is a fault. */
export async function marketingStoreFlag(
  store: Pick<MarketingStoreOps, "create" | "get">,
  client: string, subject: MarketingSubject, raise: MarketingRaise,
  route: MarketingStoredFlag["route"], now: string,
): Promise<Done> {
  const id = marketingFlagId(client, subject, raise.id);
  const record = { id, client, subject, never: raise.id, raisedAt: now,
    route, evidence: raise.evidence.split(" ") };
  const made = marketingFlagEvidenceOk(raise.evidence)
    ? await store.create(client, "flag", record) : null;
  if (!made) return { ok: false, message: "the evidence is not fixed words" };
  if (made.ok) {
    const flag = parseFlag(client, subject, raise.id, record);
    return flag ? { ok: true, created: true, flag }
      : { ok: false, message: "the flag is not whole" };
  }
  if (made.code !== "exists") return { ok: false, message: made.message };
  const was = await store.get(client, "flag", id);
  const held = was.ok ? parseFlag(client, subject, raise.id, was.record)
    : null;
  return held ? { ok: true, created: false, flag: held }
    : { ok: false, message: "a flag's record cannot be read",
      unreadable: true };
}

/** What reading the flags came to. */
export type MarketingFlagRead =
  | { ok: true; flags: MarketingStoredFlag[] } | { ok: false };

async function audited(audit: Pick<MarketingAudit, "list">, client: string,
  subjects: readonly MarketingSubject[]): Promise<Set<string> | null> {
  const r = await audit.list(client);
  if (!r.ok) return null;
  const ids = subjects.map((s) => s.id);
  return new Set(r.entries.filter((e) => e.kind === "action"
    && e.refersTo.length === 2 && ids.includes(e.refersTo[0] as string))
    .map((e) => e.refersTo[1] as string));
}

/** Every flag standing against these subjects, oldest first. Any record
 * under a flag's key that is not a flag, any flag the audit trail names
 * that the Store lacks, and any read that fails: not readable. */
export async function marketingReadFlags(
  ports: { store: Pick<MarketingStoreOps, "get">;
    audit: Pick<MarketingAudit, "list"> },
  client: string, subjects: readonly MarketingSubject[],
): Promise<MarketingFlagRead> {
  const said = await audited(ports.audit, client, subjects);
  if (!said) return { ok: false };
  const out: MarketingStoredFlag[] = [];
  const found = new Set<string>();
  for (const subject of subjects) {
    for (const { id } of MARKETING_NEVER) {
      const key = marketingFlagId(client, subject, id);
      const r = await ports.store.get(client, "flag", key);
      if (!r.ok && r.code !== "not-found") return { ok: false };
      if (!r.ok) continue;
      const f = parseFlag(client, subject, id, r.record);
      if (!f) return { ok: false };
      found.add(marketingFlagAuditKey(client, key));
      out.push(f);
    }
  }
  const lost = [...said].some((k) => !found.has(k)
    && subjects.some((s) => MARKETING_NEVER.some((n) =>
      marketingFlagAuditKey(client, marketingFlagId(client, s, n.id)) === k)));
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
