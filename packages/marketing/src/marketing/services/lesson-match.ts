// Which lessons reach a task, and who may propose and decide one. All
// pure: the store and the host call these and keep nothing here.
import {
  MarketingArtifactId, MARKETING_LESSON_QUOTE_CHARS,
  MARKETING_LESSON_REVIEW_DAYS, MARKETING_LESSON_SHOWN, MARKETING_TOOLS,
  marketingLongestQuote, type MarketingLesson,
  type MarketingLessonProposeInput,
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
  l.status === "approved" && !l.waitsFor?.length
  && l.roles.includes(role as never)
  && (l.artifacts.length === 0 || l.artifacts.includes(artifact as never));
const exact = (l: MarketingLesson, artifact: string) =>
  l.artifacts.includes(artifact as never) ? 1 : 0;
const seen = (l: MarketingLesson) => l.lastHitAt ?? l.decidedAt
  ?? l.createdAt;
/** More specific first: the exact artifact, then more repeats, then
 * the more recent. */
const order = (artifact: string) => (a: MarketingLesson,
  b: MarketingLesson) => exact(b, artifact) - exact(a, artifact)
  || b.repeats - a.repeats || seen(b).localeCompare(seen(a))
  || a.id.localeCompare(b.id);

/** The lessons for a task: approved, for the role and the artifact;
 * the client's own first, then the agency's, each by specificity. A
 * client lesson of another client is never among them. */
export function marketingLessonMatch(client: MarketingLesson[],
  agency: MarketingLesson[], role: string, artifact: string):
  MarketingLesson[] {
  const by = order(artifact);
  const own = client.filter((l) => l.scope === "client"
    && fits(l, role, artifact)).sort(by);
  const all = agency.filter((l) => l.scope === "agency"
    && fits(l, role, artifact)).sort(by);
  return [...own, ...all].slice(0, MARKETING_LESSON_SHOWN);
}

const words = (r: string) => new Set(r.toLowerCase().replace(/^do (not )?/,
  "").split(/\W+/).filter((w) => w.length > 2));

/** Pairs of lessons that tell the same thing opposite ways: one "Do",
 * one "Do not", on mostly the same words. Both are still shown. */
export function marketingLessonConflicts(ls: readonly MarketingLesson[]):
  Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const a of ls) {
    for (const b of ls) {
      if (a.id >= b.id || a.rule.startsWith("Do not")
        === b.rule.startsWith("Do not")) continue;
      const x = words(a.rule), y = words(b.rule);
      const both = [...x].filter((w) => y.has(w)).length;
      if (both / Math.max(1, x.size + y.size - both) < 0.6) continue;
      out.set(a.id, [...(out.get(a.id) ?? []), b.id]);
      out.set(b.id, [...(out.get(b.id) ?? []), a.id]);
    }
  }
  return out;
}

/** The rule of a lesson a return files by itself: a fixed template of
 * the ground and the artifact, naming the step and no one. The
 * reviewer's note is never the rule. */
const TEMPLATES: Record<string, string> = {
  fact: "Do check each fact in the {a} against its source before it "
    + "goes to review.",
  rule: "Do check the {a} against the protocol's rules for it before "
    + "it goes to review.",
  figure: "Do give each figure in the {a} its basis before it goes to "
    + "review.",
  harm: "Do check the {a} for harm to the client before it goes to "
    + "review.",
  delivery: "Do check that the {a} can be delivered by the next "
    + "department before it goes to review.",
  brief: "Do check the {a} against the signed brief before it goes to "
    + "review.",
  taste: "Do check the {a} against the client's stated taste before it "
    + "goes to review.",
};
export const marketingTemplateRule = (ground: string, artifact: string) =>
  (TEMPLATES[ground] ?? TEMPLATES["rule"]!).replace("{a}",
    artifact.replace(/-/g, " "));

/** Text as compared: one case, one spacing, one script's digits. */
export function marketingPlain(t: string): string {
  return t.normalize("NFKC").toLowerCase()
    .replace(/[\u200b-\u200f\u2060\ufeff\u0640]/g, "")
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/\s+/g, " ").trim();
}

const SKIP = new RegExp("(?<!do not )(?<!never )"
  + "\\b(skip|waive|bypass|override|ignore|"
  + "omit|disable|no need for|do not wait for)\\b.{0,40}"
  + "\\b(review|sign-?off|check|approval|approve|release|refusal)");
const URL = /(https?:|www\.|\b[a-z0-9-]+\.(com|ae|net|org|io|co)\b)/;
const MAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/;
const MONEY = new RegExp("\\d[\\d,.]*\\s*(aed|dhs?|dirhams?|usd|eur|"
  + "درهم|دراهم|د\\.إ|[$\u20ac\u00a3])|(aed|dhs?|usd|درهم|د\\.إ|"
  + "[$\u20ac\u00a3])\\s*\\d");
const TOOLS = Object.keys(MARKETING_TOOLS).filter((t) => t.includes("_"));

/** Why a rule may not stand, or null. Beyond the contract's own bound
 * on a quotation: no address, email, sum or client id; no host tool by
 * name; nothing that asks to skip a review, a check or an approval. */
export function marketingRuleRefusal(rule: string, client: string):
  string | null {
  const p = marketingPlain(rule);
  if (marketingLongestQuote(rule) > MARKETING_LESSON_QUOTE_CHARS) {
    return "a rule quotes 25 characters or more: client words are data";
  }
  if (URL.test(p) || MAIL.test(p)) {
    return "a rule holds no web address or email address";
  }
  if (MONEY.test(p)) return "a rule holds no sum of money";
  if (p.includes(marketingPlain(client))) {
    return "a rule names no client";
  }
  const flat = p.replace(/[\s-]+/g, "_");
  if (TOOLS.some((t) => flat.includes(t))) {
    return "a rule names no host tool";
  }
  if (SKIP.test(p)) {
    return "a rule never asks to skip or waive a review, a sign-off, "
      + "a check or an approval";
  }
  return null;
}
