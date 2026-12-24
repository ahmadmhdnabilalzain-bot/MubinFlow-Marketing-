// The invented client of the live proof: a small model that answers the
// agent as the owner of a home bakery, and what the run has cost.
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../../tools/lib/claude-ask.mjs";
import { SHEET_MODEL } from "../../../tools/lib/document-sheet.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const PERSONA = "You play the owner of Salt and Fig, an invented home "
  + "bakery in Ajman, in a chat with a marketing agency ordering a "
  + "website. Facts: birthday and Eid cakes, baked the day of delivery; "
  + "supermarket cake is dry by evening; about thirty family orders a "
  + "month, from Instagram @saltandfig.example; orders by WhatsApp; no "
  + "site yet; you like https://example.com/ for being calm; no logo, "
  + "no photos yet; closed Fridays. A customer said \"the cake was still "
  + "soft at nine at night\" - Mariam (agreed). Trade licence: not to "
  + "hand. Answer the agent's last message in your own plain words, at "
  + "most 40 words, everything it asks, then stop. You are in a hurry: "
  + "for anything you have no fact for, say you have none and that they "
  + "should decide, and ask for the list to approve. Invent nothing that "
  + "claims an award or a number not above. Reply with the words only.";

export async function answerAs(agent: string): Promise<string> {
  const out = await withUsage({ step: "chat-presence",
    role: "client-onboarding", service: "website",
    job: "INT-played-client", preBrief: true },
  () => claudeAsk({ model: SHEET_MODEL, system: PERSONA,
    task: `The agent said:\n${agent}` }));
  return (out as { text: string }).text.trim();
}

/** What the chat calls of this run have cost, from the spend ledger. */
export function spentSince(from: number): number {
  const dir = path.join(ROOT, "spend");
  return fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl"))
    .flatMap((f) => fs.readFileSync(path.join(dir, f), "utf8")
      .split("\n").filter(Boolean))
    .map((l) => JSON.parse(l) as { at: string; job?: string;
      costUsd: unknown })
    .filter((l) => Date.parse(l.at) >= from && l.job?.startsWith("INT-")
      && typeof l.costUsd === "number")
    .reduce((n, l) => n + (l.costUsd as number), 0);
}
