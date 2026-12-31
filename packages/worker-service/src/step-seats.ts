// The one declaration of whose each step of an order is (owner's order,
// task 4). A stopped or given-up step's matter on the team's queue is
// filed for this seat, and the list of tasks (tools/every-task.mjs) reads
// it too. A step that makes a document is its producer's, a search step
// is the seat of its own row, a step step-agents.ts names is that agent's;
// only the rest are written here.
import { rowSeat, type MarketingAgentId } from "@payroll/contract";
import { marketingCatalogueEntry } from "@payroll/engine/marketing";
import { MARKETING_STEP_AGENTS } from "@payroll/marketing/marketing";
import { SEARCH_STEPS } from "./search-order";

const AM = "account-manager", CO = "client-onboarding",
  LOGO = "logo-designer", SMM = "social-media-manager",
  PPC = "ppc-specialist", CD = "creative-director";

/** By order kind, the steps no other declaration covers. */
export const STEP_SEATS: Readonly<Record<string,
  Readonly<Record<string, string>>>> = {
  website: { intake: CO, "logo-job": LOGO, pick: AM,
    "website-film-script": AM, "brief-confirm": CO, approve: AM,
    hosting: AM, launch: "project-manager",
    "floor-guidelines": "web-developer",
    // the comparing seat of build-match-step.mjs
    "build-match": CD, "bar-compare": CD,
    "ready-to-judge": "quality-reviewer" },
  search: { brief: CO, readback: AM, payment: AM, "client-approval": AM,
    "fix-approval": AM },
  logo: { intake: CO, "brief-confirm": CO, payment: AM, facts: CO,
    "brief-approval": AM, pick: AM, review: AM, brief: LOGO, routes: LOGO,
    "routes-more": LOGO, adjust: LOGO, revise: LOGO, kit: LOGO, fix: LOGO,
    "kit-gates": LOGO, approval: CD, delivery: AM },
  schedule: { link: CO, calendar: SMM, approve: AM, post: SMM,
    campaign: PPC, monitor: SMM },
  ads: { link: CO, plan: PPC, creatives: "copywriter", build: PPC,
    money: AM, launch: PPC },
};

/** The seat of one step of an order of `kind`; none where none is
 * declared. */
export function seatOf(kind: string, step: string): string | undefined {
  const agents = MARKETING_STEP_AGENTS as Record<string,
    { agent: string }>;
  return STEP_SEATS[kind]?.[step]
    ?? (kind === "search" ? SEARCH_STEPS.find((s) => s.id === step)?.seat
      : undefined)
    ?? (kind === "website" ? marketingCatalogueEntry(step as never)
      ?.producer ?? agents[step]?.agent : undefined);
}

/** The seat of the step a job's slot names: job `<kind>-order:<id>`, slot
 * the step, or `<id>:<step>[:round]`. */
export function seatOfSlot(job: string, slot: string): string | undefined {
  const [name, order] = job.split(":");
  const kind = /^(\w+)-order$/.exec(name ?? "")?.[1];
  if (!kind || !order) return undefined;
  const parts = slot.split(":");
  return seatOf(kind, parts[0] === order ? parts[1]! : parts[0]!);
}

/** Whose the matter of a job is. Where no agent is declared for it that is
 * said, never left out: the operations manager's, with why. */
export function seatSaid(job: string, slot: string,
  declared: string | undefined):
  { seat: MarketingAgentId; why: string[] } {
  if (declared) return { seat: rowSeat(declared, job), why: [] };
  const [name, order] = job.split(":");
  const parts = slot.split(":");
  return { seat: "operations-manager" as const, why: [
    "no agent is declared for "
    + `${name!.replace(/-order$/, "")}/`
    + (parts[0] === order ? parts[1] : parts[0])] };
}
