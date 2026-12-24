// The old lines of a client's talks that their words ask about, picked
// by the pool's own meaning reader (LEDGER 5bz). Loaded by Node as is.
import { claudeAsk } from "../../../../tools/lib/claude-ask.mjs";
import { arrayIn, indexLines, PICK_SYSTEM, READER_MODEL }
  from "../../../../tools/lib/meaning-pick.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";

/** The reader takes one index of this many lines and characters; all
 * the older lines are read whole, a batch at a time, so no line and no
 * end of a long one is left out without a word. */
const BATCH = 400;
const BATCH_CHARS = 80_000;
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
  // the space keeps a message that opens with "#" from losing that line
  const docs = hits.map((text) => ({ text: ` ${text}`,
    path: "earlier talk", heading: "", headPath: [] }));
  const reply = await ask(PICK_SYSTEM,
    `Question: ${asked}\n\nIndex:\n${indexLines(docs, Infinity)}`);
  // none chosen is an answer: nothing old is being asked about
  return arrayIn(reply).flatMap((i) => hits[i - 1] ?? []);
}

/** Batches in order of age, the newest first; a line longer than a
 * batch's characters has one to itself. */
function batchesOf(lines: string[]): string[][] {
  const out: string[][] = [];
  let batch: string[] = [], size = 0;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i]!;
    if (batch.length && (batch.length === BATCH
      || size + line.length > BATCH_CHARS)) {
      out.push(batch.reverse());
      batch = [];
      size = 0;
    }
    batch.push(line);
    size += line.length;
  }
  if (batch.length) out.push(batch.reverse());
  return out;
}

export async function findLines(asked: string, lines: string[],
  client: string, ask: Ask = reader(client)): Promise<string[]> {
  // the newest batch's picks come first
  const found = (await Promise.all(batchesOf(lines).map((b) =>
    picked(asked, b, ask)))).flat();
  // too many hits: the reader chooses again, none is dropped by its age
  return (found.length > PICKED ? await picked(asked, found, ask) : found)
    .slice(0, PICKED);
}
