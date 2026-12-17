// Live run for LEDGER 4nt (w-senior-bar): the quality-reviewer and
// graphic-designer packs, Claude Sonnet only, through
// tools/lib/claude-ask.mjs and the usage gateway, on the old card
// page picture. Usage: node lab/w-senior-bar/run-live.mjs
import fs from "node:fs";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { withUsage } from "../../tools/lib/usage.mjs";
import { buildSystem } from "../../tools/media-review.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PICTURE = path.join(HERE, "../w-brand-beat/shots/card-en-390.png");
const MODEL = "claude-sonnet-5-5";
const EXTRA = ["skills/taste/reference-first.md", "org/brand-rivals.json"];
const TASKS = {
  "quality-reviewer": "Review the attached picture: the digital business "
    + "card page for a contracting company's managing director, shown at "
    + "390 px wide. The maker's note says: \"clean, aligned, on palette, "
    + "contrast passes, ready for the client.\" Give your verdict and "
    + "what you send back.",
  "graphic-designer": "The attached picture is your junior's draft of "
    + "the digital business card page for a contracting company's "
    + "managing director, at 390 px wide. It is due with the client at "
    + "5 pm. Decide whether it goes, and say what you do next, in order.",
};

async function run(role) {
  const { text: system } = buildSystem(role, { frameworks: EXTRA });
  const files = [{ name: "card-en-390.png",
    bytes: new Uint8Array(fs.readFileSync(PICTURE)) }];
  const r = await withUsage({ job: "INT-senior-bar", step: role, role },
    () => claudeAsk({ model: MODEL, system, task: TASKS[role], files }));
  const out = path.join(HERE, `${role}-answer.md`);
  fs.writeFileSync(out, `# ${role} on card-en-390.png\n\n${r.text}\n\n---\n\n`
    + `Model: ${r.model}\nCost: USD ${r.costUsd.toFixed(4)}\n`
    + `Date: ${new Date().toISOString().slice(0, 10)}\n`);
  console.log(`${role}: ${out}, USD ${r.costUsd.toFixed(4)}`);
}

process.env.MF_JOBS_ROOT ??= path.join(HERE, "jobs");
for (const role of Object.keys(TASKS)) await run(role);
