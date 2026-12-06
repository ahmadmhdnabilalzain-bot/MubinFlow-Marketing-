// The in-memory audit trail. Its storage is exposed only to tests,
// through `test.tamper`, to prove that a change or a removal is seen.
import {
  MARKETING_AUDIT_ROOT, MarketingAuditEntry, MarketingClientId,
} from "@payroll/contract";
import {
  marketingAuditCheck, marketingAuditHash, marketingCopy, marketingGuard,
  marketingIsKey, marketingOk, marketingRefuse, type MarketingAudit,
} from "../ports";

/** The raw storage of a trail, for tamper tests only. */
export interface MarketingAuditHands {
  /** The raw storage of a client's trail; a test may change it. */
  tamper(client: string): MarketingAuditEntry[];
}

const TAKEN = ["who", "at", "kind", "refersTo", "idempotencyKey"];

/** Which refusal an input earns, if any: a client that is not this
 * client first, then anything the trail does not take. */
function refusal(client: string, input: unknown) {
  if (!MarketingClientId.safeParse(client).success
    || typeof input !== "object" || input === null
    || Array.isArray(input)) {
    return marketingRefuse("invalid-entry", "not an entry");
  }
  const own = input as Record<string, unknown>;
  if ("client" in own && own.client !== client) {
    return marketingRefuse("client-mismatch", "another client's entry");
  }
  const extra = Object.keys(own).filter((k) =>
    !TAKEN.includes(k) && k !== "client");
  return extra.length > 0
    ? marketingRefuse("invalid-entry", "the trail takes only who, when, "
      + "kind and what it refers to") : null;
}

/** Makes an empty audit. */
export function marketingMemoryAudit():
{ port: MarketingAudit; test: MarketingAuditHands } {
  const trails = new Map<string, MarketingAuditEntry[]>();
  // The last entry as written, kept apart from the trail itself, so
  // that a removal at the end shows too.
  const heads = new Map<string, { seq: number; hash: string }>();
  const trail = (c: string) => {
    let t = trails.get(c);
    if (!t) trails.set(c, t = []);
    return t;
  };
  const keyed = new Map<string, MarketingAuditEntry>();
  const port: MarketingAudit = {
    append: async (client, input) => {
      const bad = refusal(client, input);
      if (bad) return bad;
      const key = input.idempotencyKey;
      if (key !== undefined && !marketingIsKey(key)) {
        return marketingRefuse("invalid-entry", "a key is a keyed id");
      }
      const first = key === undefined ? undefined
        : keyed.get(`${client}|${key}`);
      if (first) {
        return marketingOk({ entry: marketingCopy(first),
          duplicate: true });
      }
      const t = trail(client), last = t[t.length - 1];
      const { who, at, kind, refersTo } = input;
      const body = { client, seq: t.length + 1, who, at, kind, refersTo,
        previousHash: last ? last.hash : MARKETING_AUDIT_ROOT };
      const entry = { ...body, hash: marketingAuditHash(body) };
      const ok = MarketingAuditEntry.safeParse(entry);
      if (!ok.success) {
        return marketingRefuse("invalid-entry", "fails its schema");
      }
      t.push(marketingCopy(ok.data));
      heads.set(client, { seq: ok.data.seq, hash: ok.data.hash });
      if (key !== undefined) {
        keyed.set(`${client}|${key}`, marketingCopy(ok.data));
      }
      return marketingOk({ entry: marketingCopy(ok.data),
        duplicate: false });
    },
    list: async (client) => MarketingClientId.safeParse(client).success
      ? marketingOk({ entries: marketingCopy(trail(client)) })
      : marketingRefuse("invalid-entry", "not a client"),
    verify: async (client) => {
      if (!MarketingClientId.safeParse(client).success) {
        return marketingRefuse("invalid-entry", "not a client");
      }
      const t = trail(client), head = heads.get(client);
      const v = marketingAuditCheck(t, MARKETING_AUDIT_ROOT);
      const seq = head?.seq ?? 0;
      const last = t[t.length - 1];
      if (v.intact && (t.length !== seq || last?.hash !== head?.hash)) {
        const at = Math.min(t.length, seq) + 1;
        return marketingOk({ verdict: { intact: false, firstBroken: at } });
      }
      return marketingOk({ verdict: v });
    },
  };
  return { port: marketingGuard(port, "invalid-entry"),
    test: { tamper: trail } };
}
