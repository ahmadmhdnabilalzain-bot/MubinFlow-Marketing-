// The form's answer, checked before anything is sealed. Only the
// client owner submits; a team member may prepare it.
import { type Answer, ok, refuse } from "./answer";
import { HOSTS, isHostType, type HostType } from "./hosts";

export type FormAnswer = {
  hostType: HostType; submittedBy: "client-owner" | "client-member";
  ownerTick: boolean; expiresOn?: string;
  /** Non-secret facts, by field name. */
  facts: Record<string, string>;
  /** True when the grant is wider than the narrowest possible. */
  broad?: boolean;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
// A fact is a name or an address, never a key: a long unbroken run of
// token characters is refused so a secret cannot slip in as a fact.
const TOKENISH = /^[A-Za-z0-9_\-]{32,}$/;

/** Free check before a secret is sealed or used. */
export function answerArgs(a: FormAnswer): Answer<{ facts: FormAnswer }> {
  if (!isHostType(a.hostType)) {
    return refuse("unknown-host", "that host type is not one we set up; "
      + "the operator will arrange a package for you to upload", "operator");
  }
  if (a.submittedBy !== "client-owner") {
    return refuse("owner-must-submit", "a team member may prepare the "
      + "form; the account owner submits it", "client");
  }
  if (!a.ownerTick) {
    return refuse("ownership-not-confirmed", "tick that you own the "
      + "account or are authorised to give this access", "client");
  }
  if (Object.values(a.facts).some((v) => TOKENISH.test(v))) {
    return refuse("secret-in-fact", "a field holds something that looks "
      + "like a key; enter keys only in the secret box of the form",
    "client");
  }
  const missing = HOSTS[a.hostType].fields.filter((f) => !a.facts[f]);
  if (missing.length) {
    return refuse("fields-missing",
      `the form still needs: ${missing.join(", ")}`, "client");
  }
  if (a.expiresOn !== undefined && !DATE.test(a.expiresOn)) {
    return refuse("bad-expiry", "the end date is not a date", "client");
  }
  return ok({ facts: a });
}
