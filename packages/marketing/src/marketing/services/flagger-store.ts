// Where flags live. A flag is one queue item that holds one flag, made
// once under an id taken from the client, the subject and the item. No
// function here removes or replaces one: a second raise finds the
// first and leaves it as it was.
import { createHash } from "node:crypto";
import type { MarketingNeverId } from "@payroll/contract";
import {
  marketingFlagPerson, type MarketingRaise,
} from "@payroll/engine/marketing";
import type { MarketingPorts, MarketingStoreOps } from "../ports";

/** A flag as read back: what, when, why, and whose it is to decide. */
export type MarketingStoredFlag = {
  id: MarketingNeverId; raisedAt: string; evidence: string;
  person: "client" | "operator" | "no-one"; item: string;
};

const PREFIX = "flag: ";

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

/** The summary of a flag's queue item: its facts, no outside words. */
const summary = (r: MarketingRaise) =>
  `${PREFIX}${r.id} (${r.evidence})`.slice(0, 500);

type Held = { flag: MarketingStoredFlag; created: boolean };
type Done = { ok: true; held: Held } | { ok: false; message: string };

/** Stores a flag once. A flag already stored is returned unchanged. */
export async function marketingStoreFlag(
  store: Pick<MarketingPorts["store"], "create" | "get">,
  client: string, subject: string, raise: MarketingRaise, now: string,
): Promise<Done> {
  const item = marketingFlagItemId(client, subject, raise.id);
  const person = marketingFlagPerson(raise.id);
  const made = await store.create(client, "queue-item", {
    id: item, client, for: person === "client" ? "client" : "operator",
    prepared: { summary: summary(raise), documents: [],
      actions: [subject] },
    flags: [{ id: raise.id, raisedAt: now }], state: "waiting",
    createdAt: now,
  });
  if (made.ok) {
    return { ok: true, held: { created: true, flag: { id: raise.id,
      raisedAt: now, evidence: raise.evidence, person, item } } };
  }
  if (made.code !== "exists") return { ok: false, message: made.message };
  const was = await store.get(client, "queue-item", item);
  const held = was.ok ? parse(was.record, person) : null;
  return held ? { ok: true, held: { created: false, flag: held } }
    : { ok: false, message: "unreadable" };
}

function parse(r: { id: string; flags: { id: string; raisedAt: string }[];
  prepared: { summary: string } }, person: MarketingStoredFlag["person"]):
  MarketingStoredFlag | null {
  const f = r.flags[0];
  const m = /^flag: [a-z0-9-]+ \((.*)\)$/.exec(r.prepared.summary);
  return f && m ? { id: f.id as MarketingNeverId, raisedAt: f.raisedAt,
    evidence: m[1] as string, person, item: r.id } : null;
}

/** Every flag stored against these subjects, oldest first; null when
 * the Store cannot be read. */
export async function marketingReadFlags(
  store: Pick<MarketingStoreOps, "list">, client: string,
  subjects: readonly string[],
): Promise<MarketingStoredFlag[] | null> {
  const r = await store.list(client, "queue-item", (q) =>
    q.prepared.summary.startsWith(PREFIX)
    && q.prepared.actions.some((a) => subjects.includes(a)));
  if (!r.ok) return null;
  const out: MarketingStoredFlag[] = [];
  for (const { record } of r.records) {
    const id = record.flags[0]?.id as MarketingNeverId | undefined;
    const p = id ? parse(record, marketingFlagPerson(id)) : null;
    if (p) out.push(p);
  }
  return out.sort((a, b) => a.raisedAt.localeCompare(b.raisedAt)
    || a.id.localeCompare(b.id));
}
