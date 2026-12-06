// Raising flags: store each once, write the audit entry, tell the
// person the flag names. Shared by every way into the flagger.
import {
  MARKETING_ACTION_CLASSES, type MarketingAuditEntry,
  type MarketingInboxKind,
  type MarketingNeverId,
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
  marketingStoreFlag, type MarketingStoredFlag,
} from "./flagger-store";

/** Every reason the flagger refuses. */
export type MarketingFlaggerCode =
  | "invalid-input" | "not-found" | "store-failed" | "audit-failed"
  | "no-clock" | "not-a-host-route";

/** What the flagger is built over, and nothing else. */
export type MarketingFlaggerPorts =
  Pick<MarketingPorts, "store" | "audit" | "notify" | "clock">
  & { classifier: MarketingClassifier };

/** The flagger's own choices. */
export type MarketingFlaggerOptions = {
  /** The least sureness an answer is believed at (default high). */
  minSure?: "medium" | "high";
};

/** A flag in force, and whether this call made it. */
export type MarketingRaisedFlag = MarketingStoredFlag & {
  created: boolean; told: boolean;
};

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
async function recipient(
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

async function audited(
  ports: MarketingFlaggerPorts, client: string, item: string,
): Promise<boolean> {
  const r = await ports.audit.list(client);
  return r.ok && r.entries.some((e) => e.refersTo.includes(item));
}

async function tell(
  ports: MarketingFlaggerPorts, client: string, f: MarketingStoredFlag,
  subject: string, kind: MarketingInboxKind,
): Promise<boolean> {
  const to = await recipient(ports, client, f.person);
  const put = await ports.notify.put(client, { to,
    kind: to.kind === "operator" ? "operator-advice" : kind,
    refersTo: [subject, f.item] });
  return put.ok;
}

/** Stores, audits and announces each raise; a flag already held is left
 * as it was and not announced twice. */
export async function marketingRaiseAll(
  ports: MarketingFlaggerPorts, client: string, subject: string,
  raises: readonly MarketingRaise[], who: Who, kind: MarketingInboxKind,
): Promise<{ ok: true; flags: MarketingRaisedFlag[] } | Refusal> {
  const now = await ports.clock.now();
  if (!now.ok) return marketingRefuse("no-clock", "the clock is down");
  const flags: MarketingRaisedFlag[] = [];
  const seen = new Set<MarketingNeverId>();
  for (const raise of raises) {
    if (seen.has(raise.id)) continue;
    seen.add(raise.id);
    const s = await marketingStoreFlag(ports.store, client, subject, raise,
      now.instant);
    if (!s.ok) return marketingRefuse("store-failed", s.message);
    const f = s.held.flag;
    const done = !s.held.created && await audited(ports, client, f.item);
    if (!done) {
      const a = await ports.audit.append(client, { who, at: now.instant,
        kind: "action", refersTo: [subject, f.item] });
      if (!a.ok) return marketingRefuse("audit-failed", a.message);
    }
    const told = s.held.created
      && await tell(ports, client, f, subject, kind);
    flags.push({ ...f, created: s.held.created, told });
  }
  return { ok: true, flags };
}
