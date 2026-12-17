// The two seats of the floor-guidelines step (LEDGER 4mj, 4ly): the
// creative director's seat on Gemini 4 Carbon through the owner's relay
// (metered by the usage gateway under `job`), and the web developer on
// Claude Sonnet, an agent that reads its packs. The checker may read
// the whole study, so its limits are wider than a council seat's.
import { randomUUID } from "node:crypto";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import {
  marketingFloorSeatsRefusal,
  marketingFloorWriterModel, marketingTestClock,
} from "@payroll/marketing/marketing";
import { marketingGeminiCouncilMember } from
  "../../media-gen/src/council-member";
import { fetchHttp } from "../../media-gen/src/http";
import { marketingClaudeCouncilMember } from "./council-member";
import { MARKETING_COUNCIL_RELAY_ENV } from "./council-members";

const DEFAULT_RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";

export type MarketingFloorSeatsConfig = { root: string; relay?: string;
  /** What one call of the checker may spend, USD. */
  checkerCallUsd: number };

/** The writer and the checker of the step. Throws when the pair is not
 * allowed (same family, a cheap model, not the creative director's). */
export function marketingFloorSeats(job: string, c: MarketingFloorSeatsConfig):
  { writer: MarketingCouncilMember; checker: MarketingCouncilMember } {
  const writer = marketingGeminiCouncilMember({
    id: "creative-director", http: fetchHttp, job, retry5xx: false,
    relay: c.relay ?? process.env[MARKETING_COUNCIL_RELAY_ENV]
      ?? DEFAULT_RELAY });
  const checker = marketingClaudeCouncilMember({ id: "claude-web-developer",
    agent: "web-developer", model: "claude-sonnet-5-5", root: c.root,
    client: "mubinflow-floor", clock: marketingTestClock().port,
    ids: () => randomUUID(), maxTurns: 60,
    maxCostUsd: c.checkerCallUsd,
    maxSeconds: 900 });
  const bad = marketingFloorSeatsRefusal(writer, checker,
    marketingFloorWriterModel(c.root));
  if (bad !== null) throw new Error(`floor seats: ${bad}`);
  return { writer, checker };
}
