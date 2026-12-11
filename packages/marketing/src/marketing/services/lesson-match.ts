// Which lessons reach a task, and who may propose and decide one. All
// pure: the store and the host call these and keep nothing here.
import {
  MarketingArtifactId, MARKETING_LESSON_REVIEW_DAYS, MARKETING_LESSON_SHOWN,
  type MarketingLesson, type MarketingLessonProposeInput,
} from "@payroll/contract";
import { marketingCatalogueEntry } from "@payroll/engine/marketing";

type Who = string;

/** Whether the agent reviews, signs or approves the artifact. */
function judges(agent: Who, artifact: string): boolean {
  const e = marketingCatalogueEntry(artifact as never);
  return e !== undefined && ([...e.reviewers, e.signOff ?? "",
    e.approval?.by ?? ""] as string[]).includes(agent);
}

const ALL: readonly string[] = MarketingArtifactId.options;
const judgesAny = (agent: Who, artifacts: readonly string[]) =>
  (artifacts.length === 0 ? ALL : artifacts).some((a) =>
    judges(agent, a));

/** Who proposes what; a refusal's words, or null when it may. */
export function marketingMayPropose(agent: Who,
  i: Pick<MarketingLessonProposeInput, "trigger" | "artifacts">):
  string | null {
  switch (i.trigger) {
    case "return":
      return judgesAny(agent, i.artifacts) ? null : "a return's lesson is "
        + "proposed by a reviewer or the signer of that artifact";
    case "client-amend":
      return agent === "account-manager" ? null : "a client amend's "
        + "lesson is proposed by the account manager";
    case "retro":
      return agent === "operations-manager" || agent === "project-manager"
        ? null : "a retro's lesson is proposed by the chair of the retro: "
          + "the operations manager or the project manager";
    default:
      return null;
  }
}

/** Who decides a lesson; a refusal's words, or null when it may. A
 * maker never approves a lesson it proposed or one about its own role. */
export function marketingMayDecide(agent: Who, l: MarketingLesson,
  decision: "approve" | "retire"): string | null {
  const signs = (a: string) => {
    const e = marketingCatalogueEntry(a as never);
    return e?.signOff === agent || e?.approval?.by === agent;
  };
  const may = l.scope === "agency" ? agent === "operations-manager"
    : agent === "account-manager" || l.artifacts.some(signs);
  if (!may) {
    return l.scope === "agency" ? "an agency lesson is decided by the "
      + "operations manager only" : "a client lesson is decided by the "
      + "signer of its artifact or the account manager";
  }
  if (decision === "approve" && (l.proposedBy === agent
    || l.roles.includes(agent as never))) {
    return "a maker never approves its own lesson, or one about its "
      + "own role";
  }
  return null;
}

const DAY = 86_400_000;
/** An approved lesson not shown for 180 days is due a review. */
export function marketingLessonDue(l: MarketingLesson, now: string):
  boolean {
  if (l.status !== "approved") return false;
  const since = Date.parse(l.lastHitAt ?? l.decidedAt ?? l.createdAt);
  return Date.parse(now) - since > MARKETING_LESSON_REVIEW_DAYS * DAY;
}

const fits = (l: MarketingLesson, role: string, artifact: string) =>
  l.status === "approved" && l.roles.includes(role as never)
  && (l.artifacts.length === 0 || l.artifacts.includes(artifact as never));
const order = (a: MarketingLesson, b: MarketingLesson) =>
  b.repeats - a.repeats || a.createdAt.localeCompare(b.createdAt)
  || a.id.localeCompare(b.id);

/** The lessons for a task: approved, for the role and the artifact;
 * the client's own first, then the agency's. Another client's client
 * lesson is never among them. */
export function marketingLessonMatch(client: MarketingLesson[],
  agency: MarketingLesson[], role: string, artifact: string):
  MarketingLesson[] {
  const own = client.filter((l) => l.scope === "client"
    && fits(l, role, artifact)).sort(order);
  const all = agency.filter((l) => l.scope === "agency"
    && fits(l, role, artifact)).sort(order);
  return [...own, ...all].slice(0, MARKETING_LESSON_SHOWN);
}
