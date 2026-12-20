// The staged questions of an order conversation (LEDGER 4pj): the
// sets in org/intake/<service>.json, read and checked against the
// contract's shape, and what the gates ask of them. Nothing here is
// asked of the client in code: the agent reads the set, asks in stage
// order in its own words, and records each answer against its field.
import { createHash } from "node:crypto";
import {
  MARKETING_INTAKE_FIELDS, marketingGatePairs, MarketingIntakeSet,
  type MarketingIntakeQuestion, type MarketingIntakeService,
} from "@payroll/contract";
import website from "../../../../../org/intake/website.json";
import organicSocial from "../../../../../org/intake/organic-social.json";
import paid from "../../../../../org/intake/paid.json";
import paidSocial from "../../../../../org/intake/paid-social.json";
import paidSearch from "../../../../../org/intake/paid-search.json";
import searchKeywords from "../../../../../org/intake/search-keywords.json";
import searchOptimisation
  from "../../../../../org/intake/search-optimisation.json";
import emailAndMessaging
  from "../../../../../org/intake/email-and-messaging.json";
import conversion from "../../../../../org/intake/conversion.json";
import logoIdentity from "../../../../../org/intake/logo-identity.json";

const RAW: Record<MarketingIntakeService, unknown> = {
  "website": website,
  "organic-social": organicSocial,
  "paid": paid,
  "paid-social": paidSocial,
  "paid-search": paidSearch,
  "search-keywords": searchKeywords,
  "search-optimisation": searchOptimisation,
  "email-and-messaging": emailAndMessaging,
  "conversion": conversion,
  "logo-identity": logoIdentity,
};

const cache = new Map<string, MarketingIntakeSet>();
const filed = new Map<string, MarketingIntakeSet>();

/** The set as filed, its Arabic included: for the checks and the gate,
 * never shown to a client (LEDGER 4me). */
export function marketingIntakeSetFiled(service: MarketingIntakeService):
MarketingIntakeSet {
  const held = filed.get(service);
  if (held) return held;
  const set = MarketingIntakeSet.parse(RAW[service]);
  if (set.service !== service) {
    throw new Error(`org/intake/${service}.json is the set of ${
      set.service}`);
  }
  filed.set(service, set);
  return set;
}

/** The question set of a service as a client reads it: the Arabic of
 * each text shows only once its set has a passing gate record. */
export function marketingIntakeSet(service: MarketingIntakeService):
MarketingIntakeSet {
  const held = cache.get(service);
  if (held) return held;
  const set = marketingGatePairs(`data-intake-${service}`,
    marketingIntakeSetFiled(service));
  cache.set(service, set);
  return set;
}

/** A text of lines, as one line of words. */
export const marketingIntakeText = (lines: readonly string[]): string =>
  lines.join(" ");

/** The pack file a question came from. */
export const marketingIntakeSource = (q: MarketingIntakeQuestion):
string => typeof q.source === "string" ? q.source : q.source.join("");

/** The fields a set fills: the required ones (with the fields a
 * required question also fills) and the optional ones. */
export function marketingIntakeFieldsOf(set: MarketingIntakeSet) {
  const required: string[] = []; const optional: string[] = [];
  for (const st of set.stages) {
    for (const q of st.questions) {
      if (q.field === undefined) continue;
      if (q.required) required.push(q.field, ...(q.alsoFills ?? []));
      else optional.push(q.field);
    }
  }
  return { required, optional };
}

/** The required answers of a service, from the contract's mirror. */
export const marketingIntakeRequired = (s: MarketingIntakeService):
readonly string[] => MARKETING_INTAKE_FIELDS[s].required;

/** Every field a service's conversation may record. */
export const marketingIntakeKnown = (s: MarketingIntakeService):
readonly string[] => [...MARKETING_INTAKE_FIELDS[s].required,
  ...MARKETING_INTAKE_FIELDS[s].optional];

/** The hash of a deliverable list: the same for the same lines. */
export const marketingDeliverablesHash = (list: readonly string[]):
string => createHash("sha256").update(list.join("\n")).digest("hex");

const norm = (s: string) => s.normalize("NFC").replace(
  /[\s.!\u061b\u060c,]+$/g, "").replace(/^[\s]+/, "").toLowerCase();

/** Short ways to say yes, in both languages. What the client typed is
 * still kept exactly; this only decides that it means yes. */
export const MARKETING_YES_WORDS: readonly string[] = ["yes", "yes please",
  "ok", "okay", "approve", "approved", "confirm", "confirmed", "sure",
  "looks good", "نعم", "موافق", "موافقة", "أوافق", "تمام", "حسنا", "حسنًا",
  "أكد", "تم التأكيد"];

/** Whether what the client typed is a yes (the set's confirming words
 * or a short synonym) and nothing else; case and a closing full stop
 * or mark do not count. */
export const marketingIsConfirmWord = (set: MarketingIntakeSet,
  typed: string): boolean => [...set.guardrails.confirmWords,
  ...MARKETING_YES_WORDS].some((w) => norm(w) === norm(typed));

/** The fields a sector adds to the required answers: the questions
 * that name it in `requiredFor` (for example a licence number). */
export const marketingIntakeFieldsFor = (set: MarketingIntakeSet,
  sector: string | undefined): string[] => sector === undefined ? []
  : set.stages.flatMap((s) => s.questions).filter((q) =>
    q.field !== undefined && q.requiredFor?.includes(sector) === true)
    .map((q) => q.field as string);

/** What the client is told when the word is not a yes, and when the
 * brief is not yet ready: plain and friendly, nothing of the process. */
export const MARKETING_CONFIRM_HINT = "Just press Approve, or say yes, "
  + "when the list looks right to you. If something should change, tell "
  + "me and I will update it.";
export const MARKETING_NOT_YET = "Almost there: we are finishing a "
  + "few last details and will ask you to approve in a moment.";
