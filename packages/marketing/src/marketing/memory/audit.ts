// The in-memory audit trail. Its storage is exposed only to tests,
// through `tamper`, to prove that a change or a removal is seen.
import {
  MARKETING_AUDIT_ROOT, MarketingAuditEntry,
} from "@payroll/contract";
import {
  marketingAuditCheck, marketingAuditHash, marketingCopy, marketingOk,
  marketingRefuse, type MarketingAudit,
} from "../ports";

/** The audit port and the raw trails, for tamper tests. */
export interface MarketingMemoryAudit extends MarketingAudit {
  /** The raw storage of a client's trail; a test may change it. */
  tamper(client: string): MarketingAuditEntry[];
}

/** Makes an empty audit. */
export function marketingMemoryAudit(): MarketingMemoryAudit {
  const trails = new Map<string, MarketingAuditEntry[]>();
  // The last entry as written, kept apart from the trail itself, so
  // that a removal at the end shows too.
  const heads = new Map<string, { seq: number; hash: string }>();
  const trail = (c: string) => {
    let t = trails.get(c);
    if (!t) trails.set(c, t = []);
    return t;
  };
  return {
    tamper: trail,
    append: async (client, input) => {
      const t = trail(client);
      const last = t[t.length - 1];
      const body = { client, seq: t.length + 1, ...input,
        previousHash: last ? last.hash : MARKETING_AUDIT_ROOT };
      const entry = { ...body, hash: marketingAuditHash(body) };
      const ok = MarketingAuditEntry.safeParse(entry);
      if (!ok.success) {
        return marketingRefuse("invalid-entry", "fails its schema");
      }
      t.push(marketingCopy(ok.data));
      heads.set(client, { seq: ok.data.seq, hash: ok.data.hash });
      return marketingOk({ entry: marketingCopy(ok.data) });
    },
    list: async (client) =>
      marketingOk({ entries: marketingCopy(trail(client)) }),
    verify: async (client) => {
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
}
