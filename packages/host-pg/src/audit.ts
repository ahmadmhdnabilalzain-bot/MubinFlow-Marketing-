// The audit trail on PostgreSQL: append-only. The validation and the
// hashes are the in-memory trail's; the database adds two things: its
// own refusal of any change or removal of an entry (a trigger), and a
// lock for each client's trail so that two appenders never make two
// entries with one sequence number.
import {
  MARKETING_AUDIT_ROOT, MarketingAuditEntry, MarketingClientId,
} from "@payroll/contract";
import {
  marketingAuditCheck, marketingAuditHash, marketingCopy, marketingGuard,
  marketingIsKey, marketingOk, marketingRefuse, type MarketingAudit,
} from "@payroll/marketing/marketing";
import { asRecord } from "./rules";
import { forClient } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";

const TAKEN = ["who", "at", "kind", "refersTo", "idempotencyKey"];

/** Which refusal an input earns, if any. */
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

const entries = (rows: Record<string, unknown>[]) =>
  rows.map((r) => asRecord(r.entry) as MarketingAuditEntry);

/** Makes the audit over a database whose schema is applied. */
export function pgAudit(db: SqlRunner): MarketingAudit {
  const port: MarketingAudit = {
    append: async (client, input) => {
      const bad = refusal(client, input);
      if (bad) return bad;
      const key = input.idempotencyKey;
      if (key !== undefined && !marketingIsKey(key)) {
        return marketingRefuse("invalid-entry", "a key is a keyed id");
      }
      return db.transaction(async (tx) => {
        const c = forClient(tx, client);
        await c.run(S.lockAudit);
        if (key !== undefined) {
          const first = (await c.run(S.auditByKey, key)).rows[0];
          if (first) return marketingOk({ duplicate: true,
            entry: marketingCopy(asRecord(first.entry)) });
        }
        const last = (await c.run(S.auditLast)).rows[0];
        const prev = last ? asRecord(last.entry) as MarketingAuditEntry
          : undefined;
        const { who, at, kind, refersTo } = input;
        const body = { client, seq: (prev?.seq ?? 0) + 1, who, at, kind,
          refersTo, previousHash: prev ? prev.hash : MARKETING_AUDIT_ROOT };
        const ok = MarketingAuditEntry.safeParse({ ...body,
          hash: marketingAuditHash(body) });
        if (!ok.success) {
          return marketingRefuse("invalid-entry", "fails its schema");
        }
        const e = ok.data;
        await c.run(S.auditPut, e.seq, JSON.stringify(e), key ?? null);
        await c.run(S.auditHeadSet, e.seq, e.hash);
        return marketingOk({ entry: marketingCopy(e), duplicate: false });
      });
    },
    list: async (client) => MarketingClientId.safeParse(client).success
      ? marketingOk({ entries: entries((await forClient(db, client)
        .run(S.auditList)).rows) })
      : marketingRefuse("invalid-entry", "not a client"),
    verify: async (client) => {
      if (!MarketingClientId.safeParse(client).success) {
        return marketingRefuse("invalid-entry", "not a client");
      }
      const c = forClient(db, client);
      const t = entries((await c.run(S.auditList)).rows);
      const head = (await c.run(S.auditHead)).rows[0];
      const v = marketingAuditCheck(t, MARKETING_AUDIT_ROOT);
      const seq = head ? Number(head.seq) : 0, last = t[t.length - 1];
      if (v.intact && (t.length !== seq || last?.hash !== head?.hash)) {
        const at = Math.min(t.length, seq) + 1;
        return marketingOk({ verdict: { intact: false, firstBroken: at } });
      }
      return marketingOk({ verdict: v });
    },
  };
  return marketingGuard(port, "invalid-entry");
}
