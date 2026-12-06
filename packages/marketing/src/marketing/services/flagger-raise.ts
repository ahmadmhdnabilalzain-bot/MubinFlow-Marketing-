// Raising flags: store each once, write the audit entry, tell the
// person the flag names. Shared by every way into the flagger. What a
// call answers is decided from every flag standing, never from what
// this call raised.
import {
  MARKETING_ACTION_CLASSES, type MarketingAuditEntry,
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
  marketingFlagAuditKey, marketingReadFlags, marketingStoreFlag,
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

/** Runs one thing at a time for each key. */
export type MarketingSerial = <T>(key: string, fn: () => Promise<T>) =>
Promise<T>;

/** Everything a flagger call works with. */
export type MarketingFlaggerEnv = {
  ports: MarketingFlaggerPorts; options: MarketingFlaggerOptions;
  serial: MarketingSerial;
};

/** Makes a lock per key: calls on one key run in turn. */
export function marketingSerial(): MarketingSerial {
  const tails = new Map<string, Promise<unknown>>();
  return (key, fn) => {
    const run = (tails.get(key) ?? Promise.resolve()).then(fn, fn);
    const tail = run.catch(() => undefined);
    tails.set(key, tail);
    void tail.then(() => { if (tails.get(key) === tail) tails.delete(key); });
    return run;
  };
}

/** Waits for a promise at most `ms`; a late answer is dropped. */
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

/** Puts an item in an inbox unless one for these ids is already there;
 * says whether the person has been told. One at a time per item, so
 * calls at once tell once. // contract: missing: Notify.put takes no
 * idempotent key, so this holds within one process only. */
export async function marketingTellOnce(
  env: MarketingFlaggerEnv, client: string, to: MarketingRecipient,
  kind: MarketingInboxKind, refersTo: string[],
): Promise<boolean> {
  const { notify } = env.ports;
  return env.serial(`tell|${client}|${refersTo.join("|")}`, async () => {
    const have = await notify.list(client, to);
    if (!have.ok) return false;
    const there = have.items.some((i) => i.kind === kind
      && refersTo.every((r) => i.refersTo.includes(r)));
    return there || (await notify.put(client, { to, kind, refersTo })).ok;
  });
}

async function audit(
  ports: MarketingFlaggerPorts, client: string, who: Who, at: string,
  refersTo: string[],
): Promise<Refusal | null> {
  const a = await ports.audit.append(client, { who, at, kind: "action",
    refersTo });
  return a.ok ? null : marketingRefuse("audit-failed", a.message);
}

async function audited(ports: MarketingFlaggerPorts, client: string,
  item: string): Promise<boolean> {
  const r = await ports.audit.list(client);
  return r.ok && r.entries.some((e) => e.refersTo.includes(item));
}

/** Stores and audits each raise; a flag already held is left as it was,
 * and its missing audit entry is written once. */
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
    const done = !s.created && await audited(ports, client, key);
    const bad = done ? null : await env.serial(`audit|${key}`,
      async () => await audited(ports, client, key) ? null
        : audit(ports, client, who, now.instant, [subject.id, key]));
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
