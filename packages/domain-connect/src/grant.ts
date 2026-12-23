// The grant and the gate (LEDGER 4mb, 4lc): the agent changes DNS,
// the hosting link or the certificate only through `marketingAuthorise`,
// which reads the client's recorded grant. A change is refused when the
// grant has expired or been revoked, when it needs a scope the client
// did not give, when it names a host outside the client's domain, when
// it is a kind of record the site never needs, or when it is mail.
// `marketingRecordChange` logs every answer, the refusals too.
import {
  MarketingDnsChange, MarketingHostGrant, type MarketingDnsChangeKind,
  type MarketingGrantMethod, type MarketingGrantScope,
} from "@payroll/contract";
import { isMail } from "@payroll/marketing-site-deploy";

export type GrantInput = {
  id: string; client: string; jobNumber: string; domain: string;
  provider: string; method: MarketingGrantMethod;
  scope: MarketingGrantScope[];
  /** Hours the grant lasts; absent means open-ended. */
  validForHours?: number | undefined;
};
export type GrantState = "active" | "expired" | "revoked";
export type ChangeRequest = {
  kind: MarketingDnsChangeKind; name: string;
  recordType?: string; value?: string;
  /** What the record said before, kept in the change log. */
  before?: MarketingDnsChange["before"];
};
export type Decision = { ok: true } | { ok: false; refusal: string };
/** A stricter rule a caller adds on top of the gate: a reason to
 * refuse, or nothing. It can only narrow what the grant allows. */
export type ExtraRule = (c: ChangeRequest) => string | undefined;

const NEED: Record<MarketingDnsChangeKind, MarketingGrantScope> = {
  "record-set": "records", "record-remove": "records",
  "hosting-link": "hosting", certificate: "certificate",
};
const SITE_TYPES = new Set(["A", "AAAA", "CNAME"]);

/** Records the client's approval as a validated grant. */
export function marketingOpenGrant(
  i: GrantInput, now: Date,
): MarketingHostGrant {
  const end = i.validForHours === undefined ? undefined
    : new Date(now.getTime() + i.validForHours * 3_600_000).toISOString();
  return MarketingHostGrant.parse({
    id: i.id, client: i.client, jobNumber: i.jobNumber,
    domain: i.domain.toLowerCase(), provider: i.provider,
    method: i.method, scope: i.scope, grantedAt: now.toISOString(),
    expiresAt: end, openEnded: end === undefined,
    by: { kind: "client", id: i.client },
  });
}

export function marketingGrantState(
  g: MarketingHostGrant, now: Date,
): GrantState {
  if (g.revokedAt && now.getTime() >= Date.parse(g.revokedAt)) {
    return "revoked";
  }
  if (g.expiresAt && now.getTime() >= Date.parse(g.expiresAt)) {
    return "expired";
  }
  return "active";
}

/** The grant, ended now. Revoking twice keeps the first time. */
export function marketingRevoke(
  g: MarketingHostGrant, now: Date,
): MarketingHostGrant {
  if (g.revokedAt) return g;
  return MarketingHostGrant.parse({ ...g, revokedAt: now.toISOString() });
}

const inside = (name: string, domain: string) => {
  const n = name.toLowerCase().replace(/\.$/, "");
  return n === domain || n.endsWith(`.${domain}`);
};

function recordRefusal(c: ChangeRequest) {
  const type = (c.recordType ?? "").toUpperCase();
  const certificate = c.kind === "certificate";
  if (certificate && !["TXT", "CNAME", "CAA"].includes(type)) {
    return "a certificate step writes TXT, CNAME or CAA only";
  }
  if (!certificate && !SITE_TYPES.has(type)) {
    return `${type || "no"} record type is not ours`;
  }
  if (isMail({ type, name: c.name, content: c.value ?? "", ttl: 0 })) {
    return "mail records are never touched";
  }
  return undefined;
}

/** May the agent make this change under this grant, now? */
export function marketingAuthorise(
  g: MarketingHostGrant, c: ChangeRequest, now: Date, extra?: ExtraRule,
): Decision {
  const s = marketingGrantState(g, now);
  if (s !== "active") return { ok: false, refusal: `the grant is ${s}` };
  if (!g.scope.includes(NEED[c.kind])) {
    return { ok: false, refusal: `the grant has no ${NEED[c.kind]} scope` };
  }
  if (!inside(c.name, g.domain)) {
    return { ok: false, refusal: `${c.name} is outside ${g.domain}` };
  }
  if (c.kind === "record-set" || c.kind === "record-remove"
    || c.kind === "certificate") {
    const why = recordRefusal(c);
    if (why) return { ok: false, refusal: why };
  }
  const more = extra?.(c);
  return more ? { ok: false, refusal: more } : { ok: true };
}

/** The decision, written as the next line of the change log. */
export function marketingRecordChange(
  log: readonly MarketingDnsChange[], g: MarketingHostGrant,
  c: ChangeRequest, now: Date, extra?: ExtraRule,
): { log: MarketingDnsChange[]; decision: Decision } {
  const decision = marketingAuthorise(g, c, now, extra);
  const mine = log.filter((l) => l.grant === g.id);
  const entry = MarketingDnsChange.parse({
    grant: g.id, jobNumber: g.jobNumber, seq: mine.length + 1,
    at: now.toISOString(), kind: c.kind, scope: NEED[c.kind],
    recordType: c.recordType, name: c.name, value: c.value,
    before: c.before,
    accepted: decision.ok,
    refusal: decision.ok ? undefined : decision.refusal,
  });
  return { log: [...log, entry], decision };
}
