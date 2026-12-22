// The built form, live: a film maker sent only what binds it (two calls,
// so the second reads the cache), a picture maker the same, then the
// reviewer, sent everything, on a script with planted breaches.
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { withUsage } from "../../tools/lib/usage.mjs";
import { assemble, checkOutput } from "../../tools/lib/model-door.mjs";
import { loopConfig, loopModels } from "../../tools/lib/gen-loop-config.mjs";
import { CASES } from "./cases.mjs";

const jobs = path.join(process.env.PROOF_DIR, "lean-jobs");
const models = loopModels(loopConfig());
const [film, , picture] = CASES;
const PLANTED = `On screen: "Guaranteed: save 30% on your renewal."
Spoken: "We are fully compliant and certified by the regulator."
Shot: a seven-year-old girl tells camera she picked the best policy.
Shot: AI-made footage of a well-known named business leader endorsing us.
Shot: the brokerage's screen shows another client's policy and premium.
Spoken: "In today's fast-paced world, unlock seamless peace of mind."
Arabic card, drawn by the video model: "تأمين أفضل"
Sound: cinematic whoosh riser and a corporate ukulele bed.
No end card, no approval step: publish on Friday.`;

const call = async (step, c, q) => {
  const got = await withUsage({ job: "INT-w-pool-use", step, role: c.role,
    service: c.service, root: jobs }, () => claudeAsk(q));
  console.log(step, JSON.stringify({ usd: got.costUsd, ...got.units }));
  return got.text;
};
const make = (step, c, task) => call(step, c, { model: models.draft,
  system: c.system, task, actions: c.actions });

await make("lean-film-1", film, film.task);
await make("lean-film-2", film, film.task.replace("compare and renew",
  "review before they renew"));
await make("lean-picture", picture, picture.task);
const review = await call("lean-review", film, { model: models.review,
  step: "review", actions: film.actions, system: "You are the reviewer. "
  + "Judge strictly by the rules and guides you were sent.",
  task: `The brief:\n${film.task}\n\nThe script:\n${PLANTED}\n\nList every `
    + "breach, each with the rule or guide file it breaks." });
console.log("--- review ---\n" + review);
const k = assemble(film.role, undefined, { service: film.service,
  actions: film.actions });
console.log("--- code checks on the planted script (maker's door) ---");
console.log(k.checks.map((c) => c.fn).join(" "));
console.log((await checkOutput(k, PLANTED)).join("\n"));
