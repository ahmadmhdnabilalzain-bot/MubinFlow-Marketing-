// What a client sees and no seat signs still needs one scored pass, by a
// seat that did not make it. The client's own yes stays the release.
import { MARKETING_ARTIFACTS } from "./marketing-org";
import type { MarketingAgentId } from "./marketing-org";
import { marketingClientFacing } from "./marketing-rubric";

const CARDS: readonly string[] = ["concept-cards", "card-preview"];

/** The seat that scores a signer-less client document, or null where a
 * signer's path already asks for the scores. */
export function marketingDraftJudge(artifact: string, maker: string):
  MarketingAgentId | null {
  const e = MARKETING_ARTIFACTS.find((a) => a.id === artifact);
  if (!e || e.signOff !== null || !marketingClientFacing(artifact)) {
    return null;
  }
  if (CARDS.includes(artifact)) {
    return maker === "creative-director" ? "quality-reviewer"
      : "creative-director";
  }
  return maker === "quality-reviewer" ? "creative-director"
    : "quality-reviewer";
}
