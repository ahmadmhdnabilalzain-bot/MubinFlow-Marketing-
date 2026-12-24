// The old lines of a client's talks that their words ask about, picked
// by the pool's own meaning reader (LEDGER 5bz). Loaded by Node as is.
import { claudeAsk } from "../../../../tools/lib/claude-ask.mjs";
import { arrayIn, indexLines, PICK_SYSTEM, READER_MODEL }
  from "../../../../tools/lib/meaning-pick.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";

/** The reader takes one index of this many; all the older lines are
 * read, a batch at a time, so none is left out without a word. */
const BATCH = 400;
const PICKED = 5;

type Ask = (system: string, prompt: string) => Promise<string>;

const reader = (client: string): Ask => async (system, prompt) => {
  const out = await withUsage({ step: "chat-presence",
    role: "client-onboarding", service: "website",
    job: `INT-recall-${client}`, preBrief: true },
  () => claudeAsk({ model: READER_MODEL, system, task: prompt }));
  return (out as { text: string }).text;
};

async function picked(asked: string, hits: string[], ask: Ask) {
  const docs = hits.map((text) => ({ text, path: "earlier talk",
    heading: "", headPath: [] }));
  const reply = await ask(PICK_SYSTEM,
    `Question: ${asked}\n\nIndex:\n${indexLines(docs, 200)}`);
  // none chosen is an answer: nothing old is being asked about
  return arrayIn(reply).flatMap((i) => hits[i - 1] ?? []);
}

export async function findLines(asked: string, lines: string[],
  client: string, ask: Ask = reader(client)): Promise<string[]> {
  const batches: string[][] = [];
  for (let end = lines.length; end > 0; end -= BATCH) {
    batches.push(lines.slice(Math.max(0, end - BATCH), end));
  }
  // the newest batch's picks come first
  const found = (await Promise.all(batches.map((b) =>
    picked(asked, b, ask)))).flat();
  // too many hits: the reader chooses again, none is dropped by its age
  return (found.length > PICKED ? await picked(asked, found, ask) : found)
    .slice(0, PICKED);
}
