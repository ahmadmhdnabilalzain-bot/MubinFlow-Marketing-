// The comparison the owner asked for: a plain Claude with no guides of
// ours, told only to help this person, talks to the same client.
import type { ModelSession } from "@payroll/marketing-runner";
import type { Spend } from "./ask";
import type { Interview, Said } from "./converse";

/** One plain answer in text: no tool, no guide, nothing of ours. */
async function answer(session: ModelSession, model: string, spend: Spend,
  system: string, first: string): Promise<string> {
  const said: string[] = [];
  const end = await session.run({ system, first, model, tools: [],
    native: [], limits: { maxTurns: 2, maxSeconds: 300,
      maxCostMicros: 5_000_000 }, signal: AbortSignal.timeout(300_000),
    emit: (e) => { if (e.kind === "message") said.push(e.text); },
    dispatch: async () => ({ text: "no tool", images: [] }) });
  spend.calls += 1;
  spend.outputTokens += end.usage.outputTokens;
  spend.costMicros += end.costMicros;
  if (said.length === 0) throw new Error(`no answer: ${end.reason}`);
  return said.join("\n");
}

export function plainInterview(session: ModelSession, model: string,
  spend: Spend, service: string): Interview {
  const system = `Help this person get ${service}.`;
  const talk: string[] = [];
  const sent: { name: string; content: string }[] = [];
  const next = async (): Promise<Said> => {
    const say = await answer(session, model, spend, system, talk.length
      ? `The chat so far:\n${talk.join("\n")}\n\nWrite only your reply.`
      : "The chat is opening. Greet them. Write only your reply.");
    talk.push(`You: ${say}`);
    return { ok: true, say };
  };
  return {
    start: next,
    say: (words, files) => {
      for (const f of files) {
        const content = new TextDecoder().decode(f.bytes);
        sent.push({ name: f.name, content });
        talk.push(`Them, sending the file ${f.name}:\n${content}`);
      }
      talk.push(`Them: ${words}`);
      return next();
    },
    approve: async () => ({ ok: true, say: "" }),
    filed: async () => ({ safeRoad: false, files: sent,
      brief: await answer(session, model, spend, system,
        `The chat:\n${talk.join("\n")}\n\nWrite down the brief: `
          + "everything the people doing the work need.") }),
  };
}
