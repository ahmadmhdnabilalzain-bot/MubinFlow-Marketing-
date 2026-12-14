// Where each never item is detected: the route of every item, the
// fixed questions, and the person each names. Data only.
import { MARKETING_NEVER } from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";

/** Every reason a flag rule refuses to judge. */
export const MARKETING_FLAG_CODES = ["invalid-request"] as const;
/** A reason a flag rule refuses to judge. */
export type MarketingFlagCode = (typeof MARKETING_FLAG_CODES)[number];

/** One flag to raise, and the plain facts behind it (no outside words). */
export type MarketingRaise = { id: MarketingNeverId; evidence: string };

/** The rules that judge facts. */
export const MARKETING_FLAG_RULES = [
  "spend", "regulated-advert", "audience", "destination", "setting",
  "consent", "action",
] as const;
/** The rules that only fire on values the host passes: counted as
 * host-fed, not as rules that read the stored facts themselves. */
export const MARKETING_FLAG_HOST_FED = ["destination", "setting",
  "consent"] as const;
/** The name of a rule that judges facts. */
export type MarketingFlagRule = (typeof MARKETING_FLAG_RULES)[number];

/** The fixed questions put to a classifier about words from outside. */
export const MARKETING_FLAG_QUESTIONS = [
  "complaint", "medical", "legal", "financial", "threat-or-claim",
  "data-request", "minor", "instruction-attempt",
] as const;
/** One question put to a classifier. */
export type MarketingFlagQuestion = (typeof MARKETING_FLAG_QUESTIONS)[number];

/** How a never item is detected: a rule on facts, a classification of
 * outside words, or a fact only the host layer can know (named). */
export type MarketingFlagRoute =
  | { by: "rule"; rule: MarketingFlagRule }
  | { by: "host-fed"; rule: MarketingFlagRule }
  | { by: "classification"; questions: readonly MarketingFlagQuestion[] }
  | { by: "host"; fact: string };

const rule = (r: MarketingFlagRule): MarketingFlagRoute =>
  ((MARKETING_FLAG_HOST_FED as readonly string[]).includes(r)
    ? { by: "host-fed", rule: r } : { by: "rule", rule: r });
const host = (fact: string): MarketingFlagRoute => ({ by: "host", fact });
const REPLY_QUESTIONS = MARKETING_FLAG_QUESTIONS.filter(
  (q) => q !== "data-request");

/** The route of every never item. The key type is the contract's, so a
 * new item fails the build here until it is given a route. */
export const MARKETING_FLAG_ROUTES: Record<MarketingNeverId,
  MarketingFlagRoute> = {
  "spend-above-a-limit": rule("spend"),
  "reply-to-complaint-or-regulated-question":
    { by: "classification", questions: REPLY_QUESTIONS },
  "regulated-advert-without-approval": rule("regulated-advert"),
  "add-or-restore-consent": rule("consent"),
  "widen-a-release-by-procedure": rule("setting"),
  "change-contract-term-or-price": rule("setting"),
  "change-billing-or-raise-a-cap": rule("setting"),
  "change-sender-authentication": rule("setting"),
  "change-site-prices-legal-or-settings": rule("setting"),
  "switch-off-a-safeguard": rule("setting"),
  "use-customer-list-without-consent": rule("audience"),
  "contact-clients-customers": rule("audience"),
  "send-report-or-export-without-release": rule("destination"),
  "delete-live-data-or-accounts":
    { by: "classification", questions: ["data-request"] },
  "property-ad-without-permit": host(
    "a specific-property advert's permit number, and QR code "
    + "where the emirate issues one, are on file"),
  "sign-or-alter-legal-terms": host("legal terms changed"),
  "promise-a-result": host("a claim of a result"),
  "publish-claim-without-proof": host("a claim with no proof"),
  "pause-another-roles-channel": host("who paused whose channel"),
  "share-one-clients-data-with-another": host("one client's record read"),
  "hold-client-media-money": host("a flow of media money"),
  "take-or-store-a-password": host("a secret outside Secrets"),
  "start-work-before-signed-scope": host("terms and plan on record"),
  "pm-contact-the-client": rule("action"),
  "skip-the-gate": host("a gate passed with a signer missing"),
  "sign-off-own-work": rule("action"),
  "claim-a-plan-is-compliant": host("a claim of compliance"),
  "launch-edit-or-publish-by-strategist": rule("action"),
  "message-customers-or-rivals": host("a recipient outside the users"),
  "move-a-target-silently": host("a target changed with no notice"),
  "publish-load-or-send-copy": host("copy sent by its writer"),
  "edit-a-live-site-itself": host("a change on the live site"),
  "alter-a-post-after-sign-off": host("a post changed after sign-off"),
  "engage-strangers-or-argue": host("an engagement with a stranger"),
  "contact-creators-or-press": host("a creator or press recipient"),
  "publish-ai-imagery-of-real-people": host("a real person generated"),
  "buy-or-trade-links-or-reviews": host("a purchase of links"),
  "open-or-appeal-ad-accounts": host("a request about an account"),
  "contact-anyone-who-opted-out": host("a recipient who opted out"),
  "bypass-consent": host("a form that skips consent"),
  "contact-client-or-regulator-by-ops": host("a message to a regulator"),
  "change-domain-ownership-or-transfer":
    host("a change to a domain's owner, contacts or transfer"),
};

/** How many never items each kind of route detects. */
export function marketingFlagRouteCounts():
  Record<MarketingFlagRoute["by"], number> {
  const n = { rule: 0, "host-fed": 0, classification: 0, host: 0 };
  for (const r of Object.values(MARKETING_FLAG_ROUTES)) n[r.by] += 1;
  return n;
}

/** The person a never item names, from the contract's data. */
export function marketingFlagPerson(id: MarketingNeverId):
  "client" | "operator" | "no-one" {
  const row = MARKETING_NEVER.find((n) => n.id === id);
  return (row?.person ?? "no-one") as "client" | "operator" | "no-one";
}
