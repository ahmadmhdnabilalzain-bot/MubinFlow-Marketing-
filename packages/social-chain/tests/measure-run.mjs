// Live measure for LEDGER 4nm: runs the social chain on the invented
// Nursery Nook (recorded shop and rival accounts, nothing posted) with
// a Claude writer, for each package, and files what one month holds.
// Run: node --import tsx tests/measure-run.mjs <out.json> [pkgs] [stories]
// pkgs: comma list, default all three; stories: sold beside the count.
import fs from "node:fs";
import { claudeAsk } from "../../../tools/lib/claude-ask.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { checkBeats } from "@payroll/marketing-package-plan";
import { runSocialChain } from "../src/index.ts";
import { world } from "./world.ts";

const ROOT = new URL("../../../lab/w-social-beat/jobs", import.meta.url)
  .pathname;
const usage = { job: "INT-social-beat", step: "measure", role: "worker",
  root: ROOT };
const MODEL = "claude-sonnet-5-6";
const SYSTEM = "You write one social media piece for a UAE brand. "
  + "Answer with JSON only: {hook, cover, beats:[{t,picture,voice,text}]}."
  + " cover is at most 7 words. beats start at t=0 and rise. Picture: one"
  + " beat, t=0, voice empty. Carousel: one beat per slide, t=0,1,2.. voice"
  + " empty. Reel or motion: beats at seconds inside the duration; the"
  + " second beat starts by t=2; at most 2 voice words per second of each"
  + " beat; English.";
let cost = 0; let calls = 0;

function parse(t) {
  const m = /\{[\s\S]*\}/.exec(t);
  return JSON.parse(m[0]);
}

const writer = { async write(req) {
  let note = "";
  for (let i = 0; i < 3; i++) {
    const r = await withUsage(usage, () => claudeAsk({ work: 'live-proof',
      model: MODEL,
      system: SYSTEM, task: `${JSON.stringify(req)}\n${note}` }));
    cost += r.costUsd; calls += 1;
    const w = parse(r.text);
    const faults = checkBeats({ ...req, ...w });
    if (!faults.length) return w;
    note = `Fix these faults: ${faults.join("; ")}`;
  }
  throw new Error(`no valid beats for ${req.id}`);
} };

const out = { ran: new Date().toISOString().slice(0, 10), packages: {} };
const pkgs = (process.argv[3] ?? "three-a-week,six-a-week")
  .split(",");
const stories = Number(process.argv[4] ?? 0);
for (const pkg of pkgs) {
  const w = world();
  const t0 = Date.now();
  const r = await runSocialChain({ ...w.input, pkg, stories },
    { ...w.seams, writer });
  const secs = Math.round((Date.now() - t0) / 1000);
  if (!r.ok) { out.packages[pkg] = { stopped: r.stopped }; continue; }
  const rec = r.record;
  const kinds = {};
  for (const s of rec.plan.specs) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
  out.packages[pkg] = { pieces: rec.plan.specs.length, kinds,
    languages: [...new Set(rec.plan.specs.flatMap((s) => s.languages))],
    rivalsStudied: rec.study.rivals.length,
    postsStudied: 30 * (1 + rec.study.rivals.length),
    shotLines: rec.spec.pieces.reduce((n, p) => n + p.shots.length, 0),
    priceText: rec.price.text, costAedMicros: rec.price.costAedMicros,
    seconds: secs, stories,
    storyCostAed: Math.round(rec.cost.pieces.filter((x) => x.kind
      === "story").reduce((n, x) => n + x.costAedMicros, 0) / 1e4) / 100,
    storySize: rec.cost.pieces.find((x) => x.kind === "story")
      ?.width + "x" + rec.cost.pieces.find((x) => x.kind === "story")
      ?.height, sample: rec.plan.specs.slice(0, 2).map((s) => ({
      id: s.id, hook: s.hook, cover: s.cover })) };
  console.log(pkg, JSON.stringify(out.packages[pkg]).slice(0, 300));
}
out.claude = { calls, costUsd: Math.round(cost * 1e4) / 1e4, model: MODEL };
fs.writeFileSync(process.argv[2], `${JSON.stringify(out, null, 1)}\n`);
console.log("done", out.claude);
