// The concept chat, live (LEDGER 4rq, 4rn, 4kg): the real account
// manager (Sonnet, metered, hard stop at USD 1) talks to a fictional UAE
// coffee-roasting client through the page's own function; the agreed
// adjustment reaches the order file through the flow's own `amend`;
// after the lock only the picked concept can be adjusted. No real
// client or order is touched.
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/u5-chat-run.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { newStats, runnerConceptAgent, sdkSession, type ModelSession }
  from "../../../packages/runner/src";
import { gatedCommand, withUsage } from "../../../tools/lib/usage.mjs";
import { withKnowledge } from "../../../tools/lib/agent-door.mjs";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { jobWorld, CLIENT } from "../tests/job-world";
import { payOrder, seedPreviews } from "../tests/concept-seed";
import { setConceptAgent } from "../src/server/concept-say";
import { conceptChatOf, sayConcepts } from
  "../src/server/data/mine-concept-chat";
import { pickConcept } from "../src/server/data/mine-concepts";
import { storePicks } from "../../../tools/lib/pick-lock.mjs";
import { takeAdjustments } from
  "../../../tools/lib/concept-adjust-bridge.mjs";
import { adjustedIds, roundsUsed } from
  "../../../tools/lib/concept-more.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const MODEL = "claude-sonnet-5-5";
const CAP = 1_000_000;
const say = (s: string) => console.log(s);

const inner: ModelSession = sdkSession();
const session: ModelSession = { run: (r) => {
  let end!: Awaited<ReturnType<ModelSession["run"]>>;
  return withUsage({ job: "INT-lab-4rq-web", step: "concept-chat",
    role: "account-manager", dir: path.join(os.tmpdir(), "u5-usage") },
  () => gatedCommand({ provider: "anthropic", model: MODEL,
    estimateUsd: 0.12 }, async (k: { text: string }) => {
    end = await inner.run({ ...r, system: withKnowledge(r.system, k) });
    return { costUsd: end.costMicros / 1e6, units: {
      tokensIn: end.usage.inputTokens + end.usage.cachedTokens,
      tokensOut: end.usage.outputTokens } };
  }).then(() => end));
} };
const stats = newStats();
setConceptAgent(runnerConceptAgent({ root: ROOT, session, model: MODEL,
  limits: { maxTurns: 12, maxSeconds: 240, maxCostMicros: 120_000 } },
stats));

const w = await jobWorld();
await seedPreviews(w.kit, w.job, 40, ["bean-path", "drum-glow",
  "quoz-map", "cup-layers", "sack-skyline"]);
const f = loadFixture("website-concept");
await w.kit.ports.store.create(CLIENT, "document", { client: CLIENT,
  jobNumber: w.job, envelope: { ...(f["envelope"] as object),
    client: CLIENT, version: 50, status: "signed-off" },
  body: f["body"] } as never);
await payOrder(w.kit, w.orderId);
say(`ORDER ${w.orderId} job ${w.job}: five concepts of a fictional `
  + "coffee roaster in Al Quoz, paid; cap USD 1");

const talk = async (line: string) => {
  if (stats.costMicros > 700_000) throw new Error("stop: over USD 0.70");
  say(`\nCLIENT: ${line}`);
  const r = await sayConcepts(w.owner, CLIENT, w.orderId, line);
  say(r.ok ? `AGENT: ${r.value.say}${r.value.adjustment
    ? `\n[FILED concept-adjust #${r.value.adjustment}]` : ""}`
    : `[REFUSED ${r.code}: ${r.message}]`);
};
await talk("None of these feels right to me. Can you do another set?");
await talk("I like the roasting drum one, Roasted in Al Quoz, but it "
  + "feels like a factory. Our customers come for the people and the "
  + "smell of fresh beans, in the morning.");
await talk("Yes, please go ahead with that.");

const picks = storePicks(w.kit.ports.store, () => new Date().toISOString());
const list = await picks.adjustments(CLIENT, w.job);
say(`\nFILED ADJUSTMENTS: ${JSON.stringify(list.map((a) => [a.concept,
  a.change]))}`);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "u5c-"));
const file = path.join(dir, "order.json");
fs.writeFileSync(path.join(dir, "intake.txt"), "A coffee roaster.");
fs.writeFileSync(file, JSON.stringify({ client: CLIENT, orderId: w.orderId,
  brand: { kind: "existing" }, orderVersion: 1, signed: [], records: [],
  intake: { kind: "form", file: path.join(dir, "intake.txt") } }));
say("BRIDGE: " + JSON.stringify(await takeAdjustments(file, list)));
const o = JSON.parse(fs.readFileSync(file, "utf8"));
say(`ORDER AMENDMENT: ${JSON.stringify(o.amendments)}`);
say(`adjusted ids ${JSON.stringify(adjustedIds(o))}; revision rounds `
  + `used ${roundsUsed(o)}`);

say("\n-- the client picks a concept, and the five minutes pass --");
say("PICK: " + JSON.stringify(await pickConcept(w.owner, CLIENT,
  w.orderId, { concept: "quoz-map", comments: "" })));
const g = await w.kit.ports.store.get(CLIENT, "concept-pick", w.job);
if (g.ok) {
  const old = new Date(Date.now() - 301_000).toISOString();
  await w.kit.ports.store.replace(CLIENT, "concept-pick", { ...g.record,
    firstAt: old, lockedAt: new Date(Date.parse(old) + 300_000)
      .toISOString() }, g.version);
}
say("LOCKED: the chat now offers the picked concept alone");
await talk("Actually the map one, can it show our second branch too?");
await talk("And the roasting drum one, can it say since 1998?");
const v = await conceptChatOf(w.owner, CLIENT, w.orderId);
say(`TURNS KEPT: ${v.ok ? v.value.turns.length : "?"}`);
say(`\ncalls ${stats.calls}, cost USD ${(stats.costMicros / 1e6)
  .toFixed(3)}`);
await w.kit.close();
process.exit(0);
