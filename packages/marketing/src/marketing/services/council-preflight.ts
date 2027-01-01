// Every refusal the order and the seats alone decide, read before a
// single paid call (LEDGER 4mq): the council runs this first, and the
// live command shows it to the owner's gate with the rehearsal. Each
// problem is the full sentence the run would be refused with.
import { MARKETING_JOB_PATTERN }
  from "@payroll/contract";
import {
  marketingBrandKept, marketingBrandSourceProblems,
  MARKETING_COUNCIL_MEMBERS_MIN, MARKETING_COUNCIL_PICKS,
  MARKETING_COUNCIL_MODELS_MIN, type MarketingCouncilInput,
} from "@payroll/contract";
import { coreHolds } from "./council-core";
import {
  familyScreenProblems, familyStatementProblems, reworkPacketProblems,
  reworkStatementProblems,
} from "./council-family";
import type { MarketingCouncilMember } from "./council-types";
import { marketingClientLine } from "@payroll/contract";

/** A refusal in two voices: the precise reason for the record, and
 * the plain line the client may read, in both languages. */
export type MarketingSplit = { readonly id: string;
  readonly internal: string;
  readonly client: { readonly en: string; readonly ar: string } };

type CouncilLine = "core-hash" | "statements-few" | "cheap-seat" | "scope"
  | "members-few" | "models-few" | "brand";
/** The client line is read from the gated store (LEDGER 4me). */
const say = (id: CouncilLine, internal: string): MarketingSplit =>
  ({ id, internal, client: marketingClientLine(`refusal.council.${id}`) });

/** Models that are a cheap seat: not allowed on a client job (LEDGER 4db). */
const CHEAP = /haiku|flash|[-_]lite|[-_]mini\b|nano/i;
const CLIENT_JOB = new RegExp(`^${MARKETING_JOB_PATTERN}$`);

/** Why the brand source gives no brand to keep, or undefined. */
export function brandProblem(i: MarketingCouncilInput): string | undefined {
  const j = i.logoJob;
  const logo = j === undefined ? undefined : { delivered: j.delivered,
    approved: j.approved, ...(j.file === undefined ? {} : { file: j.file }),
    ...(j.colours === undefined ? {} : { colours: j.colours }) };
  const bad = marketingBrandSourceProblems(i.brandSource, logo);
  if (bad.length > 0) return bad[0];
  return marketingBrandKept(i.brandSource, logo) === null
    ? "brand source: it gives no brand to keep" : undefined;
}

/** Every problem the input and the seats alone decide, in the order
 * the council meets them, each in both voices; [] when the run may
 * start. Only `client` ever goes to a client. */
export function councilPreflightSplit(i: MarketingCouncilInput,
  members: readonly MarketingCouncilMember[]): MarketingSplit[] {
  const out: MarketingSplit[] = [];
  if (!coreHolds(i.core)) {
    out.push(say("core-hash",
      "the core's hash is not the hash of its text"));
  }
  if (i.statements.length < MARKETING_COUNCIL_PICKS) {
    out.push(say("statements-few", `${i.statements.length} strategy `
      + "statements: the five share none, so at least five are needed"));
  }
  const cheap = members.filter((m) => CHEAP.test(m.model));
  if (CLIENT_JOB.test(i.job) && cheap.length > 0) {
    out.push(say("cheap-seat", `a client job takes no cheap seat `
      + `(LEDGER 4db): ${cheap.map((m) => `${m.id} on ${m.model}`)
        .join(", ")}`));
  }
  const scope = [...familyStatementProblems(i), ...familyScreenProblems(i),
    ...reworkStatementProblems(i), ...reworkPacketProblems(i)];
  if (scope.length > 0) {
    out.push(say("scope", `the brief's scope: ${scope.join("; ")}`));
  }
  if (members.length < MARKETING_COUNCIL_MEMBERS_MIN) {
    out.push(say("members-few", `after the call to sit only `
      + `${members.length} members are left, at least `
      + `${MARKETING_COUNCIL_MEMBERS_MIN} are needed`));
  }
  if (new Set(members.map((m) => m.model)).size
    < MARKETING_COUNCIL_MODELS_MIN) {
    out.push(say("models-few", "after the call to sit the members left "
      + "are of one model, at least "
      + `${MARKETING_COUNCIL_MODELS_MIN} are needed`));
  }
  const brand = brandProblem(i);
  if (brand !== undefined) out.push(say("brand", brand));
  return out;
}

/** The same problems as the precise sentences, for the record. */
export function councilPreflight(i: MarketingCouncilInput,
  members: readonly MarketingCouncilMember[]): string[] {
  return councilPreflightSplit(i, members).map((p) => p.internal);
}
