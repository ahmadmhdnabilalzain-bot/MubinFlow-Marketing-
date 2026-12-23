// The live 4zo proof: guides are moved away, a real order step runs with
// real seats, its judge reads the same, and the files are put back.
// `node gap-run.mjs voice-one|voice-all|voice-again|people`.
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { withUsage } from "../../tools/lib/usage.mjs";
import { forCall, ROOT } from "../../tools/lib/actions.mjs";
import { gapDir, readGaps } from "../../tools/lib/action-gaps.mjs";
import { loopConfig, loopModels } from "../../tools/lib/gen-loop-config.mjs";
import { CASES } from "./cases.mjs";

const WORK = process.env.PROOF_DIR, jobs = path.join(WORK, "gap-jobs");
const files = (id) => [...new Set([false, true].flatMap((review) => forCall({
  declared: [id], review }).record.opened.map((x) => x.file)))]
  .filter((f) => !f.startsWith("org/"));
const voice = { role: "sound-designer", service: "social-content",
  actions: ["voice-over"], system: "You write voice-over for a UAE "
    + "marketing agency.", task: "Write a 20-second voice-over for an "
    + "insurance brokerage in Dubai that helps small businesses renew "
    + "their cover. Mark pace and pauses. Call it [Brokerage]." };
const RUNS = {
  "voice-one": { ...voice, hide: ["skills/media-generation/voice.md"] },
  "voice-all": { ...voice, hide: files("voice-over") },
  "voice-again": { ...voice, hide: files("voice-over") },
  people: { ...CASES[2], hide: ["skills/media-generation/"
    + "photographed-people.md"] },
};
const name = process.argv[2], c = RUNS[name];
const models = loopModels(loopConfig());
const away = fs.mkdtempSync(path.join(WORK, "hidden-"));
const at = (f, i) => [path.join(ROOT, f), path.join(away, String(i))];
const step = (kind, q) => withUsage({ job: "INT-w-pool-use",
  step: `gap-${name}-${kind}`, role: c.role, service: c.service,
  root: jobs }, () => claudeAsk(q));
c.hide.forEach((f, i) => fs.renameSync(...at(f, i)));
try {
  console.log("hidden:", c.hide.join(" "));
  const made = await step("make", { model: models.draft, system: c.system,
    task: c.task, actions: c.actions });
  console.log("--- made ---\n", made.text);
  const judged = await step("review", { model: models.review, step: "review",
    system: "You judge marketing work strictly.", actions: c.actions,
    task: `The task:\n${c.task}\n\nThe work:\n${made.text}\n\nScore it `
      + "1 to 10 and list what to change." });
  console.log("--- judged ---\n", judged.text);
} finally {
  c.hide.forEach((f, i) => fs.renameSync(...at(f, i).reverse()));
}
const dir = gapDir(process.env, jobs);
console.log("--- gaps ---");
for (const r of readGaps(dir)) console.log(JSON.stringify(r));
