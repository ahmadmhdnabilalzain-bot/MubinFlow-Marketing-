// The old lines of a client's talks that their words ask about, picked
// by the pool's own meaning reader (LEDGER 5bz). Loaded by Node as is.
import { claudeAsk } from "../../../../tools/lib/claude-ask.mjs";
import { arrayIn, indexLines, PICK_SYSTEM, READER_MODEL }
  from "../../../../tools/lib/meaning-pick.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";

/** The reader takes one index; the newest lines fill it. */
const MOST = 400;
const PICKED = 5;

export async function findLines(asked: string, lines: string[],
  client: string): Promise<string[]> {
  const hits = lines.slice(-MOST);
  const ask = async (system: string, prompt: string) => {
    const out = await withUsage({ step: "chat-presence",
      role: "client-onboarding", service: "website",
      job: `INT-recall-${client}`, preBrief: true },
    () => claudeAsk({ work: 'client-brief',
      model: READER_MODEL, system, task: prompt }));
    return (out as { text: string }).text;
  };
  const docs = hits.map((text) => ({ text, path: "earlier talk",
    heading: "", headPath: [] }));
  const reply = await ask(PICK_SYSTEM,
    `Question: ${asked}\n\nIndex:\n${indexLines(docs, 200)}`);
  // none chosen is an answer: nothing old is being asked about
  return arrayIn(reply).flatMap((i) => hits[i - 1] ?? []).slice(0, PICKED);
}
