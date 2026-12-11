// Each answer engine sits behind one port. The package never holds a
// key and never calls an engine itself: a caller supplies an Engine,
// and tests supply recorded answers. Asking is a real call to a third
// party, so the caller decides when, and logs the conditions.
import { Answer, type EngineId, type Prompt } from "./types";

export interface RunConditions {
  /** UAE city or IP setting, logged-out, device: written down per run. */
  location: string; loggedOut: boolean; device: string;
}

export interface Engine {
  id: EngineId;
  ask(prompt: Prompt, c: RunConditions): Promise<Answer>;
}

/** An engine that replays recorded answers, keyed by prompt id. Runs
 *  are returned in order, then the last one repeats. */
export function recorded(id: EngineId,
  answers: Record<string, Answer[]>): Engine {
  const used = new Map<string, number>();
  return {
    id,
    ask(prompt) {
      const list = answers[prompt.id];
      if (list === undefined || list.length === 0) {
        return Promise.reject(new Error(`no recording for ${prompt.id}`));
      }
      const n = used.get(prompt.id) ?? 0;
      used.set(prompt.id, n + 1);
      const a = list[Math.min(n, list.length - 1)]!;
      return Promise.resolve(Answer.parse({ ...a, engine: id }));
    },
  };
}

/** Runs every prompt on every engine `runs` times. An engine that
 *  fails on a prompt is reported, not hidden. */
export async function collect(engines: Engine[], prompts: Prompt[],
  c: RunConditions, runs = 3):
  Promise<{ answers: Answer[]; failures: string[] }> {
  const answers: Answer[] = [];
  const failures: string[] = [];
  for (const e of engines) {
    for (const p of prompts) {
      for (let r = 0; r < runs; r++) {
        try { answers.push(await e.ask(p, c)); }
        catch (err) {
          failures.push(`${e.id}/${p.id}: ${(err as Error).message}`);
          break;
        }
      }
    }
  }
  return { answers, failures };
}
