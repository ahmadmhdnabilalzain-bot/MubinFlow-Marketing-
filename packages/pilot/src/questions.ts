// The questions for the client, delivered in the pilot: a file in the
// run folder, written once for each version of the brief, and a line
// on the page. In the product the same questions reach the client's
// screen and inbox. The words come from the brief's section 13; what
// waits for each answer is worked out by the engine from the data.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { marketingQuestionsView } from "@payroll/engine/marketing";
import type { Pilot } from "./host";

const SIGNED = ["signed-off", "released"];

/** The file a version's questions are in, inside the run folder. */
export const questionsFile = (folder: string, version: number) =>
  path.join(folder, "pilot", `questions-for-client-v${version}.md`);

/** The questions of a brief body as the client reads them, or null. */
export function questionsText(body: unknown): string | null {
  const groups = marketingQuestionsView(body);
  if (groups.length === 0) return null;
  const out = ["# Questions for you", "",
    "These are the things only you can tell us. Answer what you can: "
    + "the study of your business goes on while we wait.", ""];
  for (const g of groups) {
    out.push(`## ${g.group}`, "");
    for (const q of g.questions) {
      out.push(`- ${q.ask}`, `  Why we ask: ${q.why}`);
      if (q.waits.length > 0) {
        out.push(`  Waiting for this answer: ${q.waits.join(", ")}`);
      }
    }
    out.push("");
  }
  return out.join("\n");
}

/** Writes the questions of the newest signed brief, once for each
 * version: a file already there is left as it is. Returns the file
 * written, or null. */
export async function sendQuestions(p: Pilot, client: string):
  Promise<string | null> {
  const l = await p.ports.store.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status));
  const top = l.ok ? l.records.map((r) => r.record).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0] : undefined;
  if (top === undefined) return null;
  const file = questionsFile(p.folder, top.envelope.version);
  const text = questionsText(top.body);
  if (text === null || existsSync(file)) return null;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
}

/** The line for the page: what was sent, or nothing. */
export function questionsLine(body: unknown, version: number): string {
  const n = marketingQuestionsView(body)
    .reduce((a, g) => a + g.questions.length, 0);
  return n === 0 ? "" : `${n} question${n === 1 ? "" : "s"} for the `
    + `client, in pilot/questions-for-client-v${version}.md`;
}
