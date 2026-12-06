// "Let the expert decide": whether the client's one standing choice
// can stand as their approval of a plan or a piece. Pure: it reads the
// choice, the document and what the host knows, and says yes with the
// approval and the reasons, or no, and a person decides.
import {
  MarketingExpertChoice as ChoiceShape,
  MarketingExpertUse,
} from "@payroll/contract";
import type {
  MarketingEnvelope, MarketingExpertChoice, MarketingNeverId,
} from "@payroll/contract";
import { marketingCatalogueEntry, marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFils } from "./spend";

/** Every reason the choice does not stand for an item. */
export const MARKETING_EXPERT_CODES = [
  "no-choice", "choice-wrong-client", "choice-ended",
  "choice-out-of-dates", "wrong-document", "no-chain", "not-signed-off",
  "chain-incomplete", "review-asks-change", "over-budget",
  "money-invalid", "regulated-sector", "regulated-claim", "needs-proof",
  "flagged", "viewer-holds",
] as const;
/** A reason the choice does not stand for an item. */
export type MarketingExpertCode = (typeof MARKETING_EXPERT_CODES)[number];

/** What the host knows of the item the choice is asked to cover. */
export type MarketingExpertInput = {
  choice: MarketingExpertChoice | undefined;
  client: string;
  today: string;
  covers: "plan" | "piece";
  envelope: MarketingEnvelope;
  /** The document is major: the named approver has then approved it. */
  major: boolean;
  /** The reviewers the rules owe on it, the Arabic editor included. */
  required: readonly string[];
  /** Dirhams: the budget the client stated, what is committed under
   * it, and what this item adds (a paid generation or boost). */
  money: { stated: string; committed: string; adds: string };
  regulatedSector: boolean;
  claims: { regulated: boolean; needsProof: boolean };
  /** Everything the flagger raised on the item. */
  flags: readonly MarketingNeverId[];
  /** The viewer's questions it did not answer for the piece. */
  viewerHolds: readonly string[];
};

/** Yes: the approval to enter, the chain and the reasons; or no. */
export type MarketingExpertAnswer =
  | { ok: true; approval: { name: string; role: string; date: string;
    proof: string };
  chain: MarketingExpertUse["chain"]; why: string[] }
  | (MarketingRefusal<MarketingExpertCode> & { person: "client" });

type Refused = Extract<MarketingExpertAnswer, { ok: false }>;
const no = (code: MarketingExpertCode, message: string): Refused =>
  ({ ...marketingRefuse(code, message), person: "client" });

function choiceProblem(i: MarketingExpertInput): Refused | null {
  const p = ChoiceShape.safeParse(i.choice);
  if (!p.success) return no("no-choice", "The client has not chosen it.");
  const c = p.data;
  if (c.client !== i.client) {
    return no("choice-wrong-client", "The choice is another client's.");
  }
  if (c.status !== "active") return no("choice-ended", "It has ended.");
  return i.today < c.start || i.today > c.end
    ? no("choice-out-of-dates", "Today is outside the choice.") : null;
}

function chainOf(i: MarketingExpertInput):
  Refused | { chain: MarketingExpertUse["chain"] } {
  const e = i.envelope;
  const entry = marketingCatalogueEntry(e.artifact);
  if (!entry || e.client !== i.client) {
    return no("wrong-document", "The document is not the client's.");
  }
  if (entry.signOff === null) return no("no-chain", "It has no signer.");
  if (e.status !== "signed-off" || e.signOff?.by !== entry.signOff) {
    return no("not-signed-off", "The signer has not signed it off.");
  }
  const asked = e.reviews.find((r) => r.verdict !== "agree");
  if (asked) {
    return no("review-asks-change", `${asked.by} asks for a change.`);
  }
  const have = e.reviews.map((r) => r.by as string);
  if (!i.required.every((r) => have.includes(r))) {
    return no("chain-incomplete", "A required review is missing.");
  }
  const chain: MarketingExpertUse["chain"] = [
    { role: "maker", by: e.author, said: "made" },
    ...e.reviews.map((r) => ({ role: "reviewer" as const, by: r.by,
      said: "agree" as const })),
    { role: "signer", by: entry.signOff, said: "signed-off" }];
  if (!i.major) return { chain };
  if (entry.approval === null || e.approval?.by !== entry.approval.by) {
    return no("chain-incomplete", "The named approver has not approved.");
  }
  return { chain: [...chain, { role: "approver", by: e.approval.by,
    said: "approved" }] };
}

function limitProblem(i: MarketingExpertInput): Refused | null {
  const s = marketingFils(i.money.stated);
  const c = marketingFils(i.money.committed);
  const a = marketingFils(i.money.adds);
  if (s === null || c === null || a === null) {
    return no("money-invalid", "An amount is not money.");
  }
  if (c + a > s) return no("over-budget", "It goes past the budget.");
  if (i.regulatedSector) {
    return no("regulated-sector", "A regulated client decides itself.");
  }
  if (i.claims.regulated) return no("regulated-claim", "A claim is regulated.");
  if (i.claims.needsProof) return no("needs-proof", "A claim needs proof.");
  if (i.flags.length > 0) return no("flagged", "The flagger raised it.");
  return i.covers === "piece" && i.viewerHolds.length > 0
    ? no("viewer-holds", "The viewer could not answer for the piece.")
    : null;
}

/** Whether the client's choice stands as their approval of this item.
 * It never decides what a person must: any doubt is a refusal. */
export function marketingExpertCover(i: MarketingExpertInput):
  MarketingExpertAnswer {
  try {
    const bad = choiceProblem(i) ?? limitProblem(i);
    if (bad) return bad;
    const got = chainOf(i);
    if ("ok" in got) return got;
    const by = i.choice!.chosenBy;
    return { ok: true, chain: got.chain, approval: { name: by.name,
      role: `${by.role}, by their choice to let the expert decide`
        .slice(0, 120),
      date: i.today, proof: `expert-decides ${i.choice!.id}` },
    why: ["It was within the budget the client stated.",
      "Every reviewer agreed and the signer signed it off.",
      ...(i.major ? ["The named approver approved it."] : []),
      "No claim needing proof or regulated, no flag, and no question "
      + "the viewer left open."] };
  } catch {
    return no("no-choice", "The facts could not be read.");
  }
}
