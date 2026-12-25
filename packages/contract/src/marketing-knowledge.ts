// What the judge and the agents who make and review a piece draw on
// (LEDGER 4ol): "knowledge is shared; the only difference is that the
// judge is on Opus". One function gives the knowledge of a kind of
// piece to every role, so the packs, the standards and the references
// are the same for a maker, a reviewer and the judge; only the model
// seat differs, and the judge's is the creative director's (Opus).
import {
  marketingReferencesOf, type MarketingFloorPieceKind,
} from "./marketing-floor-all";
import { marketingStandardsBlock } from "./marketing-standards";
import runtime from "../../../org/runtime.json";

/** The packs every maker, reviewer and judge of a judged piece holds:
 * the generated judge standards and the shared taste pack. */
export const MARKETING_JUDGED_PACKS = ["judge-standards", "taste"] as const;

export const MARKETING_KNOWLEDGE_ROLES = ["maker", "reviewer",
  "judge"] as const;
export type MarketingKnowledgeRole =
  typeof MARKETING_KNOWLEDGE_ROLES[number];

export type MarketingKnowledge = { packs: string[]; standards: string;
  references: string[]; seat: string | null };

const models = runtime.models as Record<string, string>;
/** An agent's one model, everywhere it runs (org/runtime.json, 5dh). */
export function marketingModelOf(agent: string): string {
  const model = models[agent];
  if (model === undefined) throw new Error(`no ${agent} model`);
  return model;
}
/** The judge's seat: the creative director's model. */
export const MARKETING_JUDGE_SEAT: string =
  models["creative-director"] as string;

/** The knowledge of a role on a kind of piece. `agent` is the maker's or
 * reviewer's own agent id, for its seat; the judge has the one seat. */
export function marketingKnowledgeOf(kind: MarketingFloorPieceKind,
  role: MarketingKnowledgeRole, o: { agent?: string;
    guidelines?: readonly { id: string; sentence: string }[];
    /** The judge's task, which is blind, leaves the references' names
     * out of the text; its knowledge of them is the same. */
    blind?: boolean } = {}):
  MarketingKnowledge {
  return { packs: [...MARKETING_JUDGED_PACKS],
    standards: marketingStandardsBlock({ kind,
      ...(o.guidelines ? { guidelines: o.guidelines } : {}),
      ...(o.blind === true ? { blind: true } : {}) }),
    references: marketingReferencesOf(kind).map((r) => r.id),
    seat: role === "judge" ? MARKETING_JUDGE_SEAT
      : o.agent === undefined ? null : models[o.agent] ?? null };
}
