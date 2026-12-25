// The second agent's verdict on the brief (LEDGER 5cw): what each later
// maker would have to guess. Code, not the agent, shuts the payment
// page while one guess is something only the client knows.
import { z } from "zod";
import type { MarketingIntakeService } from "@payroll/contract";
import type { MarketingIntakeVerdict } from "@payroll/marketing/marketing";
import type { SessionTool } from "./types";

const str = { type: "string" };

export const VerdictShape = z.object({ enough: z.boolean(),
  guesses: z.array(z.object({ maker: z.string(), what: z.string(),
    onlyClient: z.boolean() })),
  hosting: z.object({ domain: z.string(), webSpace: z.string() })
    .optional(),
  later: z.array(z.string()).optional() });

export const verdictTool = (service: MarketingIntakeService):
SessionTool => ({ name: "verdict", description: "Your judgement: what "
  + "each later maker would have to guess, whether the brief is enough, "
  + "and what would only be nice to have (`later`). Call it once.",
inputSchema: { type: "object", required: ["enough", "guesses",
  ...(service === "website" ? ["hosting"] : [])], properties: {
  enough: { type: "boolean" },
  guesses: { type: "array", items: { type: "object",
    required: ["maker", "what", "onlyClient"], properties: { maker: str,
      what: str, onlyClient: { type: "boolean" } } } },
  ...(service === "website" ? { hosting: { type: "object",
    required: ["domain", "webSpace"], properties: { domain: str,
      webSpace: str } } } : {}),
  later: { type: "array", items: str } } } });

const UNSAID = /^\s*(unknown|not (known|stated|said)|)\s*$/i;

/** The website delivery would have to guess where the site goes. */
function unsaidHosting(h: z.infer<typeof VerdictShape>["hosting"]) {
  const missing = [["domain name", h?.domain], ["web space", h?.webSpace]]
    .filter(([, v]) => v === undefined || UNSAID.test(v as string))
    .map(([k]) => k as string);
  return missing.length === 0 ? [] : [`delivery: where their ${
    missing.join(" and ")} are, or that they have none`];
}

/** The verdict the chat keeps: each guess only the client can settle is
 * a gap, and no yes stands beside one. */
export function judged(service: MarketingIntakeService,
  v: z.infer<typeof VerdictShape>): MarketingIntakeVerdict {
  const gaps = [...(service === "website" ? unsaidHosting(v.hosting) : []),
    ...v.guesses.filter((g) => g.onlyClient)
      .map((g) => `${g.maker}: ${g.what}`)];
  return { enough: v.enough && gaps.length === 0, gaps,
    ...(v.later ? { later: v.later } : {}) };
}
