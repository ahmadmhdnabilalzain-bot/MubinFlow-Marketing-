// Live proof (LEDGER 4on, 4kg): the packs a graphic designer can open
// follow the job's services. Scope comes from the real `marketingScope`
// for a made-up Dubai bakery. The selection is shown for a website-only
// and an all-in-one order (no model call); one real maker step (Sonnet,
// metered, no judging) runs on the website-only order.
// Run from packages/runner:
//   node --import tsx ../../lab/w-pack-scope/run.ts [out-dir]
import {
  existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { marketingScope }
  from "../../packages/engine/src/marketing/scope";
import { marketingOk } from "../../packages/marketing/src/marketing/index";
import { createRunner, sdkSession } from "../../packages/runner/src";
import { readAgentFile } from "../../packages/runner/src/definition";
import { packsInScope } from "../../packages/runner/src/pack-scope";
import type { ModelSession, RunEvent }
  from "../../packages/runner/src/types";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const OUT = process.argv[2] ?? `${ROOT}/lab/w-pack-scope/out`;
const MODEL = "claude-sonnet-5-5";
const SHOWN = ["read", "glob", "grep", "knowledge_search", "task_update"];
const CLIENT = "demo-bakery";
const PERIOD = "2026-12-01-31d";
mkdirSync(`${OUT}/jobs/internal/INT-pack-scope/order-file`,
  { recursive: true });
writeFileSync(`${OUT}/jobs/internal/INT-pack-scope/order-file/cap.json`,
  JSON.stringify({ capUsd: 1 }));
process.env["MF_JOBS_ROOT"] = `${OUT}/jobs`;

const base = { client: CLIENT, period: PERIOD, website: true,
  choice: { client: CLIENT, mode: "experts" as const } };
const websiteOnly = marketingScope({ ...base, ticked: [], connections: [],
  capabilities: [], paidAdvertising: "unknown",
  budgets: { contentCreating: "0.00", boostingAndOthers: "0.00" } });
const allInOne = marketingScope({ ...base, paidAdvertising: "allowed",
  budgets: { contentCreating: "1000.00", boostingAndOthers: "500.00" },
  ticked: ["instagram", "meta-ads", "google-ads"],
  connections: [{ platform: "instagram", state: "linked" },
    { platform: "meta-ads", state: "linked" },
    { platform: "google-ads", state: "linked" }],
  capabilities: [{ platform: "instagram", contentKind: "image",
    offered: true }] });
if (!websiteOnly.ok || !allInOne.ok) throw new Error("scope refused");

const agent = readAgentFile(ROOT, "graphic-designer");
const lines: string[] = ["# w-pack-scope live run", "",
  `Date: ${new Date().toISOString()}`, ""];
for (const [name, s] of [["website-only", websiteOnly.scope],
  ["all-in-one", allInOne.scope]] as const) {
  const kept = packsInScope(ROOT, agent.id, agent.packs, s.inScope)
    .map((p) => p.id);
  const dropped = agent.packs.map((p) => p.id).filter((i) =>
    !kept.includes(i));
  lines.push(`## ${name} order (selection, no model call)`, "",
    `services in scope: ${s.inScope.join(", ")}`, "",
    `packs listed by the agent file: ${agent.packs.length}`, "",
    `packs opened (${kept.length}): ${kept.join(", ")}`, "",
    `packs closed (${dropped.length}): ${dropped.join(", ") || "none"}`,
    "");
}

const sonnet = (b: ModelSession): ModelSession => ({
  run: (r) => b.run({ ...r, model: MODEL, tools: r.tools.filter((t) =>
    SHOWN.includes(t.name)) }) });
function sonnetRoot(): string {
  const root = `${OUT}/root`;
  if (existsSync(root)) return root;
  mkdirSync(`${root}/agents`, { recursive: true });
  for (const e of readdirSync(ROOT)) {
    if (e !== "agents" && !existsSync(`${root}/${e}`)) {
      try { symlinkSync(`${ROOT}/${e}`, `${root}/${e}`); } catch { /* skip */ }
    }
  }
  for (const a of readdirSync(`${ROOT}/agents`)) {
    mkdirSync(`${root}/agents/${a}`, { recursive: true });
    const f = `${ROOT}/agents/${a}/agent.md`;
    if (!existsSync(f)) continue;
    writeFileSync(`${root}/agents/${a}/agent.md`, readFileSync(f, "utf8")
      .replace(/^model: claude-opus-5-5$/m, `model: ${MODEL}`));
  }
  return root;
}

const todo = "Sweet Crumb Bakery (made up, Dubai) bought a website only. "
  + "Plan the homepage hero picture: search your knowledge for what a food "
  + "hero needs and for how the Arabic and English headline sit on it, "
  + "read the best file, then also search for digital billboard and "
  + "Instagram carousel sizes and try to read any pack about them. Report "
  + "the files you read and anything you could not open. Do not generate "
  + "anything.";
const events: RunEvent[] = [];
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }),
localDate: async () => ({ ok: true as const,
  date: new Date().toISOString().slice(0, 10) }) };
const runner = createRunner({ root: sonnetRoot(), clock,
  session: sonnet(sdkSession(process.env["MARKETING_RUNNER_CLAUDE"])),
  services: websiteOnly.scope.inScope,
  limits: { maxTurns: 14, maxSeconds: 900, maxCostMicros: 700_000 },
  sink: { event: (e) => { events.push(e); } },
  ids: () => "00000000-0000-4000-8000-0000000000a1" });
const task = { id: "00000000-0000-4000-9000-0000000000a1", client: CLIENT,
  jobNumber: "INT-pack-scope", agent: "graphic-designer",
  artifact: "design-deliverable", step: "start", todo, builtFrom: [],
  period: PERIOD, version: 1, state: "running" as const,
  createdAt: new Date().toISOString() };
const res = await runner.run(CLIENT, { task: task as never,
  tools: { call: async () => marketingOk({ output: {} }) as never } });
if (!res.ok) console.log("REFUSED", JSON.stringify(res).slice(0, 400));
const end = events.find((e) => e.kind === "end");
const start = events.find((e) => e.kind === "start");
const said = events.filter((e) => e.kind === "message"
  && e.role === "assistant").map((e) => (e as { text: string }).text);
const closed = ["out-of-home", "platform-specs", "social-media-manager"];
const shut = ["playbooks/social-carousel.md", "playbooks/paid-ads.md",
  "examples/rimal-carousel.md", "frameworks/studied-social.md"];
const touched = end?.kind === "end" ? [...end.packFilesRead,
  ...end.knowledgeHits].filter((f) => closed.includes(f.split("/")[0]!)
  || shut.some((x) => f.endsWith(x))) : ["no end"];
writeFileSync(`${OUT}/events.json`, JSON.stringify(events, null, 1));
lines.push("## One real maker step (website-only order)", "",
  `model: ${start?.kind === "start" ? start.model : "?"}`, "",
  `skills shown to the model: ${start?.kind === "start" ? start.skills
    .join(", ") : "?"}`, "",
  `end: ${end?.kind === "end" ? end.reason : "no end"}, turns ${
    end?.kind === "end" ? end.turns : "?"}, USD ${
    end?.kind === "end" ? (end.costMicros / 1e6).toFixed(4) : "?"}`, "",
  `packFilesRead: ${JSON.stringify(end?.kind === "end"
    ? end.packFilesRead : [])}`, "",
  `knowledgeHits: ${JSON.stringify(end?.kind === "end"
    ? end.knowledgeHits : [])}`, "",
  `out-of-scope files touched: ${touched.length === 0 ? "none"
    : touched.join(", ")}`, "",
  "last answer:", "", `> ${(said.at(-1) ?? "").replace(/\s+/g, " ")
    .slice(0, 900)}`, "");
writeFileSync(`${ROOT}/lab/w-pack-scope/run.md`, lines.join("\n"));
console.log(lines.join("\n"));
