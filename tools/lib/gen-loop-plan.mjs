// A picture or film prompt that breaks a rule goes back to its writer
// with the rule in words, twice at most, before anything is rendered
// (22 December: one banned word in a prompt threw a whole paid post
// away). What still breaks a rule is refused as before.
import { assertPremake, premake } from "./pre-make.mjs";

export const PLAN_REPAIRS = 2;

const planOf = (job, prompt, checklist) => ({
  kind: job.premakeKind ?? job.kind, madeBy: job.madeBy,
  inputs: job.inputs ?? [], prompt, checklist });

/** The rules a writer can put right in the words of the prompt. The
 * others (the pause, the path, the inputs) are no fault of its words. */
const WORDS = new Set(["arabic-in-picture", "neon", "stock", "emoji",
  "void-colour"]);

function faultsOf(job, prompt, checklist) {
  const all = premake(planOf(job, prompt, checklist),
    { config: job.premakeConfig });
  if (all.some((r) => !WORDS.has(r.rule))) return [];
  return [...all.map((r) => r.why), ...(job.planCheck?.(prompt) ?? [])];
}

/** The prompt once it holds every rule. `again(task)` asks the writer. */
export async function fitPlan(job, first, checklist, again) {
  let prompt = first;
  for (let n = 0; n < PLAN_REPAIRS; n += 1) {
    const bad = faultsOf(job, prompt, checklist);
    if (bad.length === 0) break;
    prompt = await again(`${job.task}\n\n--- your prompt ---\n${prompt}`
      + `\n\n--- refused, put right every one ---\n- ${bad.join("\n- ")}`
      + "\n\nAnswer with the whole corrected prompt only. Say what is in "
      + "the picture; do not name what is banned, not even to exclude it.");
  }
  assertPremake(planOf(job, prompt, checklist),
    { config: job.premakeConfig });
  return prompt;
}
