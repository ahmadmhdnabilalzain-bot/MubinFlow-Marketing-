// What the needs method adds to the intake agents (LEDGER 5bw): the
// method itself, carried whole; the later steps of the order, read from
// org/services.json and the lifecycle, never a list kept here; the
// reply fields; and the agent's eyes on a client's picture.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const METHOD = "skills/client-onboarding/frameworks/needs-method.md";
const STAGES = ["onboarding", "strategy", "planning", "production",
  "execution", "reporting", "optimisation", "operations"];

export const needsMethod = (root: string): string =>
  readFileSync(join(root, METHOD), "utf8");

const read = (root: string, file: string) =>
  JSON.parse(readFileSync(join(root, file), "utf8")) as unknown;

type Lifecycle = { stage: string; artifacts: Record<string,
  { needs?: { artifact: string }[] }> };

/** The steps after the brief for this service, each with what it reads:
 * `artifact: reads a, b`. */
export function laterSteps(root: string, service: string): string[] {
  const all = read(root, "org/services.json") as {
    services: { id: string; artifacts: string[] }[] };
  const own = all.services.find((s) => s.id === service)?.artifacts
    ?? [];
  const reads = new Map<string, string[]>();
  for (const stage of STAGES) {
    const f = read(root, `org/lifecycle/${stage}.json`) as Lifecycle;
    for (const [id, a] of Object.entries(f.artifacts)) {
      reads.set(id, (a.needs ?? []).map((n) => n.artifact));
    }
  }
  return own.map((id) => `${id}: reads ${(reads.get(id)
    ?? ["client-brief"]).join(", ")}`);
}

const str = { type: "string" };
const bool = { type: "boolean" };

export const needsProps = {
  needs: { type: "array", description: "The whole needs list as worked "
    + "out now (replaces the last).", items: { type: "object",
    required: ["id", "what", "step", "why", "without", "must", "way",
      "status"], properties: { id: str, what: str, step: str, why: str,
      without: str, must: bool, way: { enum: ["known", "found", "ask",
        "agent", "cannot"] }, status: { enum: ["open", "met"] }, by: str,
      around: str, file: bool } } },
  materials: { type: "array", description: "Files that passed the look, "
    + "each against its need. For a page you captured give `address` and "
    + "`clientSaid`: the client's answer to your question about that "
    + "very page.", items: { type: "object",
    required: ["need", "name"], properties: { need: str, name: str,
      address: str, clientSaid: { type: "object",
        required: ["answer", "words", "question"], properties: {
          answer: { enum: ["yes", "no", "unclear"], description: "yes "
            + "only when the client plainly agreed to this page; no when "
            + "it refused; unclear for anything else" },
          words: { type: "string", description: "The client's whole "
            + "latest message, as typed." },
          question: { type: "string", description: "The words of your "
            + "message that it answers." } } } } } },
  secretSeen: { type: "boolean", description: "True when the client's "
    + "last words held a password or other secret." },
};
