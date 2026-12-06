// Raising flags: store each once, write the audit entry, tell the
// person the flag names. Shared by every way into the flagger. What a
// call answers is decided from every flag standing, never from what
// this call raised.
import {
  Id, MARKETING_ACTION_CLASSES, type MarketingAuditEntry,
  type MarketingInboxKind, type MarketingNeverId,
} from "@payroll/contract";
import {
  MARKETING_REPLY_CLASS_IDS, type MarketingRaise,
} from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingPorts, type MarketingRecipient,
  type MarketingRefusal,
} from "../ports";
import type { MarketingClassifier } from "./flagger-classifier";
import {
  marketingFlagAuditKey, marketingFlagKey, marketingReadFlags,
  marketingStoreFlag,
  type MarketingStoredFlag, type MarketingSubject,
} from "./flagger-store";

/** Every reason the flagger refuses. */
export type MarketingFlaggerCode =
  | "invalid-input" | "not-found" | "store-failed" | "audit-failed"
  | "no-clock" | "not-a-host-route" | "flags-unreadable" | "port-failed";

/** What the flagger is built over, and nothing else. */
export type MarketingFlaggerPorts =
  Pick<MarketingPorts, "store" | "audit" | "notify" | "clock">
  & { classifier: MarketingClassifier };

/** The flagger's own choices. */
export type MarketingFlaggerOptions = {
  /** The holder id the operator's settings are stored under. */
  operatorHolder?: string;
  /** How long the classifier is waited for (default 20 seconds). */
  classifierTimeoutMs?: number;
};

/** The least sureness an answer is believed at: the operator's setting;
 * with none to read, the strictest, so more is flagged. */
export async function marketingSureness(
  env: { ports: Pick<MarketingFlaggerPorts, "store">;
    options: MarketingFlaggerOptions },
): Promise<"medium" | "high"> {
  const l = await env.ports.store.list(env.options.operatorHolder
    ?? "operator", "operator-settings");
  const top = l.ok ? l.records.map((r) => r.record)
    .sort((a, b) => a.version - b.version).pop() : undefined;
  return top?.settings.minClassifierSureness === "medium" ? "medium"
    : "high";
}

/** Everything a flagger call works with. */
export type MarketingFlaggerEnv = {
  ports: MarketingFlaggerPorts; options: MarketingFlaggerOptions;
};

/** An id as the flagger takes it: a UUID in lower case. One check, in
 * one place, so an id in another letter case is never a second id.
 * contract: missing (the schema accepts any case). */
export const MarketingLowerId = Id.refine((v) => v === v.toLowerCase(),
  { message: "an id is in lower case" });

/** Waits for a promise at most `ms`, exclusive of scheduling jitter: an
 * answer a few milliseconds either side of the limit may fall either
 * way, and a late answer is dropped. */
export function marketingWithin<T>(ms: number, p: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => {
    timer = setTimeout(() => no(new Error("too slow")), ms);
  });
  return Promise.race([p, late]).finally(() => clearTimeout(timer));
}

/** A flag in force, and whether the person it names was told. */
export type MarketingRaisedFlag = MarketingStoredFlag & { told: boolean };
type Who = MarketingAuditEntry["who"];
type Refusal = MarketingRefusal<MarketingFlaggerCode>;

/** The agent a comment's flags are written under: the owner of the
 * reply classes, from the policy data. */
export function marketingReplyOwner(): Who {
  const c = MARKETING_ACTION_CLASSES.find((x) =>
    x.id === MARKETING_REPLY_CLASS_IDS[0]);
  return { kind: "agent", agent: (c?.owner === "all" || !c
    ? "social-media-manager" : c.owner) as never };
}

/** Whom a person names: the client's owner (who set the switch), or
 * the operator when no owner can be read. */
export async function marketingRecipient(
  ports: MarketingFlaggerPorts, client: string, person: string,
): Promise<MarketingRecipient> {
  if (person === "client") {
    // contract: missing. The client's users are not listed anywhere;
    // the signer of the switch is the one owner known.
    const s = await ports.store.get(client, "switch", client);
    if (s.ok) {
      return { kind: "user", userId: s.record.changedBy.userId,
        role: "client-owner" };
    }
  }
  return { kind: "operator" };
}

/** Puts an item in an inbox once: the key is made from the client, the
 * person, the kind and what it refers to, so a second put, from this
 * process or another, answers the first item. Says whether the person
 * has been told. */
export async function marketingTellOnce(
  env: MarketingFlaggerEnv, client: string, to: MarketingRecipient,
  kind: MarketingInboxKind, refersTo: string[],
): Promise<boolean> {
  const idempotencyKey = marketingFlagKey(client, "tell",
    JSON.stringify(to), kind, ...refersTo);
  const put = await env.ports.notify.put(client, { to, kind, refersTo,
    idempotencyKey });
  return put.ok;
}

/** An audit entry written once whoever asks: the trail answers the
 * first entry to a second, from this process or another. */
export async function marketingAuditOnce(
  ports: MarketingFlaggerPorts, client: string, who: Who, at: string,
  kind: MarketingAuditEntry["kind"], refersTo: string[], key: string,
): Promise<Refusal | null> {
  const a = await ports.audit.append(client, { who, at, kind, refersTo,
    idempotencyKey: key });
  return a.ok ? null : marketingRefuse("audit-failed", a.message);
}

/** Stores and audits each raise; a flag already held is left as it was,
 * and its audit entry is written once, by whoever gets there first. */
export async function marketingRaiseAll(
  env: MarketingFlaggerEnv, client: string, subject: MarketingSubject,
  raises: readonly MarketingRaise[], who: Who,
  route: MarketingStoredFlag["route"],
): Promise<{ ok: true } | Refusal> {
  const { ports } = env;
  const now = await ports.clock.now();
  if (!now.ok) return marketingRefuse("no-clock", "the clock is down");
  const seen = new Set<MarketingNeverId>();
  for (const raise of raises) {
    if (seen.has(raise.id)) continue;
    seen.add(raise.id);
    const s = await marketingStoreFlag(ports.store, client, subject, raise,
      route, now.instant);
    if (!s.ok) {
      return marketingRefuse(s.unreadable ? "flags-unreadable"
        : "store-failed", s.message);
    }
    const key = marketingFlagAuditKey(client, s.flag.item);
    const bad = await marketingAuditOnce(ports, client, who, now.instant,
      "action", [subject.id, key], marketingFlagKey(client, "audit", key));
    if (bad) return bad;
  }
  return { ok: true };
}

/** The flags standing against these subjects, each told to its person
 * (again, if the first telling failed). A flag that cannot be read is a
 * refusal, which every caller treats as flagged. */
export async function marketingSettle(
  env: MarketingFlaggerEnv, client: string,
  subjects: readonly MarketingSubject[], kind: MarketingInboxKind,
): Promise<{ ok: true; flags: MarketingRaisedFlag[]; told: boolean }
  | Refusal> {
  const read = await marketingReadFlags(env.ports, client, subjects);
  if (!read.ok) {
    return marketingRefuse("flags-unreadable", "the flags cannot be read");
  }
  const flags: MarketingRaisedFlag[] = [];
  for (const f of read.flags) {
    const to = await marketingRecipient(env.ports, client, f.person);
    const told = await marketingTellOnce(env, client, to,
      to.kind === "operator" ? "operator-advice" : kind,
      [(subjects[0] as MarketingSubject).id, f.item]);
    flags.push({ ...f, told });
  }
  return { ok: true, flags, told: flags.every((f) => f.told) };
}
