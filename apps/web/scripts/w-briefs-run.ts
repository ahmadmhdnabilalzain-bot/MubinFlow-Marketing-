// One service's intake chat to a filed brief, live (W-BRIEFS; LEDGER
// 4kg, 4lc, 4su, 4ua, 4fq, 4rz): the real production route (`runChat`:
// order, intake stages, the pool opened by the door) with the real
// client-onboarding agent on Sonnet, answered by a scripted client
// (tools/fixtures/w-briefs-answers.mjs). The Opus review step is held
// (4ua) and judging is held (4sm): neither runs here. Prints the
// scripted answers, every usage line, the brief and the gate results.
// Usage: MF_JOBS_ROOT=<dir> NODE_USE_ENV_PROXY=1 \
//   tsx scripts/w-briefs-run.ts <service> [capUsd]
import path from "node:path";
import {
  chatSession, doorSession, newStats, runnerIntakeAgent,
  runnerIntakeReviewer, sdkSession,
} from "@payroll/marketing-runner";
import {
  marketingChatMissing, marketingChatProblems,
} from "@payroll/marketing/marketing";
import { marketingChatKey } from "@payroll/contract";
import { jobWorld, CLIENT } from "../tests/job-world";
import { runChat, setChatPeople, viewChat } from "../src/server/chat";
import {
  readUsage, spentUsd, writeCap,
} from "../../../tools/lib/usage.mjs";
import { gateClientText } from "../../../tools/lib/owner-terms-gate.mjs";
import { ANSWERS } from "../../../tools/fixtures/w-briefs-answers.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["client-question"];

const say = (s: string) => console.log(s);
const SERVICE = process.argv[2] ?? "";
const CAP = Number(process.argv[3] ?? "Infinity");
const sheet = (ANSWERS as Record<string, { opening: string;
  facts: [RegExp, string][] }>)[SERVICE];
if (!sheet) throw new Error(`no scripted answers for "${SERVICE}"`);
const root = process.env["MF_JOBS_ROOT"];
if (!root) throw new Error("set MF_JOBS_ROOT");
const slug = String(CLIENT).toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const dir = path.join(root, "internal", `INT-intake-${slug}`);
if (Number.isFinite(CAP)) writeCap(dir, CAP);
const w = await jobWorld();
// no money limit on a Claude call (4ui): the run's own limits are
// turns and seconds only
const stats = newStats();
const cfg = { root: path.resolve(process.cwd(), "..", ".."),
  session: chatSession(doorSession(sdkSession(), { model:
    "claude-sonnet-5-6",
    estimateUsd: 0.12, actions: ACTIONS })), model: "claude-sonnet-5-6",
  limits: { maxTurns: 12, maxSeconds: 240,
    maxCostMicros: Number.POSITIVE_INFINITY } };
const base = runnerIntakeAgent(cfg, stats);
// every try of the agent is shown: what it said and why the last try
// before it was sent back, if it was (the owner-terms gate at the exit)
const agent: typeof base = async (i) => {
  const t = await base(i);
  say(`  [try] sent back because: ${i.notice ?? "-"}\n  [try] said: ${
    t.say}`);
  return t;
};
setChatPeople({ agent,
  reviewer: runnerIntakeReviewer(cfg, stats) });
const r = await w.w.flow.choose(CLIENT, "lean",
  { start: "2027-01-03", days: 30 }, SERVICE);
if (!r.ok) throw new Error(r.code);
const act = (a: object) => runChat({ client: CLIENT, service: SERVICE,
  ...a } as never);
say(`W-BRIEFS ${SERVICE}, ${new Date().toISOString().slice(0, 10)}; `
  + `cap ${Number.isFinite(CAP) ? CAP : "none (4ui)"}`);
say("SCRIPTED ANSWERS (tools/fixtures/w-briefs-answers.mjs):");
say("  opening: " + sheet.opening);
for (const [re, t] of sheet.facts) say(`  when ${re}: ${t}`);
say("\nSTART: " + JSON.stringify(await act({ kind: "start",
  order: r.order.id })));
const reply = (said: string) => {
  const hit = sheet.facts.filter(([re]) => re.test(said)).map(([, t]) => t);
  return hit.length > 0 ? hit.join(" ") : "Yes, that is right.";
};
const spent = () => spentUsd(readUsage(dir));
let said = "";
const more = () => !Number.isFinite(CAP) || spent() < CAP - 0.1;
for (let n = 0; n < 12 && more(); n++) {
  const line = n === 0 ? sheet.opening : reply(said);
  const o = await act({ kind: "reply", text: line });
  const v = await viewChat(CLIENT, SERVICE);
  said = v?.turns.at(-1)?.text ?? "";
  say(`\nCLIENT ${n + 1}: ${line}\nAGENT: ${said}\n[ok=${(o as {
    ok: boolean }).ok} ready=${v?.ready} spent=${spent().toFixed(3)}`
    + `${v?.notice ? ` notice=${v.notice}` : ""}]`);
  if (v?.ready) break;
}
const key = marketingChatKey(CLIENT, SERVICE as never);
const v = await viewChat(CLIENT, SERVICE);
if (v?.ready) {
  say("\nCONFIRM: " + JSON.stringify(await act({ kind: "confirm",
    text: "Confirmed" })));
  say("HAND-OVER: " + JSON.stringify(await act({ kind: "hand-over" })));
}
const g = await w.kit.ports.store.get(CLIENT, "intake-chat", key);
const st = g.ok ? g.record : null;
say("\nTHE DOOR'S USAGE LINES (" + dir + ")");
for (const l of readUsage(dir) as Record<string, any>[]) {
  if (l.outcome === "pending") continue;
  say(JSON.stringify({ step: l.step, role: l.role, model: l.model,
    outcome: l.outcome, costUsd: l.costUsd, rulesVersion:
      l.rulesVersion ?? null, pool: l.pool ?? null }));
}
say(`\nmodel calls ${readUsage(dir).filter((x: any) => x.outcome
  !== "pending").length}, total USD ${spent().toFixed(3)} (cap ${CAP})`);
say("OPUS REVIEW STEP: held (4ua); judging: held (4sm); not run, not "
  + "counted as passed.");
if (st) {
  say("\nTHE BRIEF (state.brief of the signed chat):");
  const rows: { heading: string; text: string }[] = Array.isArray(
    st.brief) ? st.brief : Object.entries(st.brief ?? {}).map(
    ([heading, text]) => ({ heading, text: String(text) }));
  for (const b of rows) say(`## ${b.heading}\n${b.text}`);
  const all = rows.map((b) => `${b.heading}\n${b.text}`).join("\n\n");
  let gate = "pass";
  try { gateClientText(all, "brief"); } catch (e) {
    gate = "FAIL: " + (e as Error).message;
  }
  const each = rows.map((b) => {
    try { gateClientText(`${b.heading}\n${b.text}`, "brief"); return "ok"; }
    catch { return "fail"; }
  });
  say(`\nGATE gateClientText(brief): ${gate} (sections: ${each.join(",")})`);
  say(`QUESTION SET COMPLETENESS: missing=${JSON.stringify(
    marketingChatMissing(st))} problems=${JSON.stringify(
    marketingChatProblems(st))} ready=${st.ready} review=${JSON.stringify(
    st.review)}`);
}
await w.kit.close();
process.exit(0);
