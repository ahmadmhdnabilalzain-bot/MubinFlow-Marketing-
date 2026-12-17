// The service terms in force (LEDGER 4ea): the version and the wording
// hash the operator sets once, kept in the database. The operator gives
// the wording itself, in English and in Arabic; it is refused unless
// both state the plain points (4no) and the hash is worked out here, so
// no hash stands for a wording nobody read. A service order is
// paid only after the client has been shown and has accepted exactly
// these terms; with none set, billing refuses and says the operator
// sets them. The billing service reads the terms without waiting, so the
// host reads them into memory at start and again at every change.
import { createHash } from "node:crypto";
import { MarketingSigner } from "@payroll/contract";
import { marketingTermsPlainProblems } from "@payroll/marketing-signup";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "@payroll/marketing/marketing";
import type { KeyValue } from "@payroll/marketing-watch";

export type ServiceTerms = { version: string; wordingHash: string };
type Code = "not-permitted" | "invalid-input" | "unavailable";

const VERSION = /^[A-Za-z0-9._-]{1,40}$/;
export type ServiceWording = { version: string; wording: string;
  wordingAr: string };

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
    async set(who: unknown, w: ServiceWording):
    Promise<MarketingAnswer<{ terms: ServiceTerms }, Code>> {
      const s = MarketingSigner.safeParse(who);
      if (!s.success || s.data.role !== "operator") {
        return marketingRefuse("not-permitted", "only an operator sets "
          + "the service terms");
      }
      const lacks = [...marketingTermsPlainProblems(w.wording ?? "", "en")
        .map((p) => `en:${p}`), ...marketingTermsPlainProblems(
        w.wordingAr ?? "", "ar").map((p) => `ar:${p}`)];
      if (!VERSION.test(w.version) || lacks.length > 0) {
        return marketingRefuse("invalid-input", "a version of letters, "
          + "digits, . _ -, and a wording in English and Arabic that "
          + `states every plain point; missing: ${lacks.join(", ")}`);
      }
      const t: ServiceTerms = { version: w.version, wordingHash:
        createHash("sha256").update(`${w.wording}\n${w.wordingAr}`)
          .digest("hex") };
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
