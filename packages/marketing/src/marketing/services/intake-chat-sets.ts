// The staged questions of an order conversation (LEDGER 4pj): the
// sets in org/intake/<service>.json, read and checked against the
// contract's shape, and what the gates ask of them. Nothing here is
// asked of the client in code: the agent reads the set, asks in stage
// order in its own words, and records each answer against its field.
import { createHash } from "node:crypto";
import {
  MARKETING_INTAKE_FIELDS, MarketingIntakeSet,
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

/** The question set of a service; throws when its file is not a set. */
export function marketingIntakeSet(service: MarketingIntakeService):
MarketingIntakeSet {
  const held = cache.get(service);
  if (held) return held;
  const set = MarketingIntakeSet.parse(RAW[service]);
  if (set.service !== service) {
    throw new Error(`org/intake/${service}.json is the set of ${
      set.service}`);
  }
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

const norm = (s: string) => s.normalize("NFC").replace(/[\s.!\u061b]+$/g,
  "").replace(/^[\s]+/, "").toLowerCase();

/** Whether what the client typed is the confirming word and nothing
 * else (case and a closing full stop or mark do not count). */
export const marketingIsConfirmWord = (set: MarketingIntakeSet,
  typed: string): boolean => set.guardrails.confirmWords.some((w) =>
  norm(w) === norm(typed));
