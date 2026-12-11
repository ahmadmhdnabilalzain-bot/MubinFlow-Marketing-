// The service terms in force (LEDGER 4ea): the version and the wording
// hash the operator sets once, kept in the database. A service order is
// paid only after the client has been shown and has accepted exactly
// these terms; with none set, billing refuses and says the operator
// sets them. The billing service reads the terms without waiting, so the
// host reads them into memory at start and again at every change.
import { MarketingSigner } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "@payroll/marketing/marketing";
import type { KeyValue } from "@payroll/marketing-watch";

export type ServiceTerms = { version: string; wordingHash: string };
type Code = "not-permitted" | "invalid-input" | "unavailable";

const VERSION = /^[A-Za-z0-9._-]{1,40}$/;
const HASH = /^[0-9a-f]{64}$/;

/** The terms cell: `get` is what billing is given. */
export function termsCell(ports: Pick<MarketingPorts, "audit">,
  kv: KeyValue, now: () => string) {
  let held: ServiceTerms | undefined;
  return {
    /** The terms now in force, or undefined while none are set. */
    get: (): ServiceTerms | undefined => held,
    async load(): Promise<void> {
      const v = await kv.get("terms");
      held = v ? JSON.parse(v) as ServiceTerms : undefined;
    },
    /** Sets the terms; only an operator, and every change is audited. */
    async set(who: unknown, t: ServiceTerms):
    Promise<MarketingAnswer<{ terms: ServiceTerms }, Code>> {
      const s = MarketingSigner.safeParse(who);
      if (!s.success || s.data.role !== "operator") {
        return marketingRefuse("not-permitted", "only an operator sets "
          + "the service terms");
      }
      if (!VERSION.test(t.version) || !HASH.test(t.wordingHash)) {
        return marketingRefuse("invalid-input", "a version of letters, "
          + "digits, . _ -, and the wording's SHA-256 in 64 hex digits");
      }
      const a = await ports.audit.append("operator", { who: { kind:
        "signer", signer: s.data }, at: now(), kind: "setting",
      refersTo: [crypto.randomUUID()] });
      if (!a.ok) return marketingRefuse("unavailable", a.message);
      await kv.put("terms", JSON.stringify(t));
      held = t;
      return marketingOk({ terms: t });
    },
  };
}
export type TermsCell = ReturnType<typeof termsCell>;
