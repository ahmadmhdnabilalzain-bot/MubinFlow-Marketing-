// The live proof with real agents (LEDGER 4kg, 5bz): the real chat desk,
// its records on disk, the real client-onboarding agent and reviewer and
// a played client, with "are you there?", a change of mind mid-turn and a
// return the next day by the desk's clock. It runs outside the web
// app, so outside the release gate, as the practice talks do: nobody
// real is touched. Ceiling 3 dollars; it stops at 2.50.
// Usage: NODE_USE_ENV_PROXY=1 tsx scripts/live-chat-desk-proof.ts <out>
import fs from "node:fs";
import path from "node:path";
import { marketingUseLineFinder } from "@payroll/marketing/marketing";
import { jobWorld, CLIENT } from "../tests/job-world";
import { chatAct, chatView, type ChatAct } from "../src/server/chat-run";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";
import { guardedKit } from "../src/server/chat-desk-guard";
import { runnerChatPeople } from "../src/server/chat-people";
import { judgePresence } from "../src/server/chat-presence";
import { findLines } from "../src/server/earlier-lines";
import { serviceRecords } from "../src/server/social-view-node";
import { withUsage } from "../src/server/usage-context";
import { answerAs, spentSince } from "./live-chat-player";

const out = path.resolve(process.argv[2] ?? "proof");
fs.mkdirSync(out, { recursive: true });
process.env["MF_JOBS_ROOT"] = path.join(out, "jobs");
process.env["MARKETING_SERVICE_FOLDER"] = path.join(out, "kept");
const records = serviceRecords();
if (!records) throw new Error("no folder to keep the talk in");
const w = await jobWorld();
const { agent, reviewer, reader } = runnerChatPeople("claude-sonnet-5-6",
  path.resolve(import.meta.dirname, "../../.."));
marketingUseLineFinder(findLines);

const t0 = Date.now();
let ahead = 0;
const now = () => Date.now() + ahead;
const said: string[] = [];
const note = (s: string) => {
  said.push(`[${((Date.now() - t0) / 1000).toFixed(0)}s] ${s}`);
  console.log(said.at(-1));
  fs.writeFileSync(path.join(out, "talk.txt"), `${said.join("\n")}\n`);
};
const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));

const act = (a: ChatAct, step: Parameters<DeskEngine["start"]>[3],
  wanted: () => boolean) => withUsage({ job: "INT-intake-live-chat",
  step: "intake-chat", role: "client-onboarding", service: "website",
  preBrief: true }, () => chatAct(guardedKit(w.kit, wanted).ports,
  { agent, reviewer, reader, records, step }, a));
const engine: DeskEngine = {
  turns: async (client, service) =>
    (await chatView(w.kit.ports, client, service))?.turns ?? [],
  start: (client, service, order, step, wanted) =>
    act({ kind: "start", client, order, service }, step, wanted),
  reply: (client, service, text, step, _by, wanted) =>
    act({ kind: "reply", client, text, service }, step, wanted),
  resume: (client, service, step, _by, wanted) =>
    act({ kind: "resume", client, service }, step, wanted),
  upload: async () => ({ ok: false, code: "upload-refused" }),
};
const desk = chatDesk({ records, engine, id: "proof", now,
  judge: (t) => judgePresence(t, CLIENT),
  team: async (_c, _s, cause) => note(`TEAM told: ${cause}`),
  log: (l) => note(`log: ${l}`) });
const run = () => void desk.run(CLIENT, "website")
  .catch((e: unknown) => note(`run failed: ${String(e)}`));

let n = 0;
const say = async (text: string) => {
  n += 1;
  await desk.post(CLIENT, "website", { id: `m${n}`, text });
  note(`client: ${text}`);
  run();
};
let shown = "";
/** The screen's lines while a turn runs, then the agent's answer. */
async function answered(since: number): Promise<string> {
  for (let i = 0; i < 600; i += 1) {
    const v = await desk.view(CLIENT, "website");
    const lines = v.extras.map((e) => [e.from, e.code, e.step, e.text]
      .filter(Boolean).join(" ")).join(" | ");
    const screen = `${v.busy ? "busy" : "done"} ${v.step ?? ""} ${lines}`;
    if (screen !== shown) note(`screen: ${screen.slice(0, 200)}`);
    shown = screen;
    if (!v.busy) break;
    run();
    await sleep(2);
  }
  const turns = await engine.turns(CLIENT, "website");
  const at = turns.map((t) => t.from).lastIndexOf("agent");
  const text = turns[at]?.text ?? "";
  note(`agent (${((Date.now() - since) / 1000).toFixed(0)}s, spent $${
    spentSince(t0).toFixed(2)}): ${text}`);
  return text;
}
const ready = async () =>
  (await chatView(w.kit.ports, CLIENT, "website"))?.ready === true;

let since = Date.now();
await desk.post(CLIENT, "website", { id: "m0", kind: "start",
  text: "", order: w.orderId });
run();
let last = await answered(since);
for (let turn = 1; turn <= 9 && !(await ready()); turn += 1) {
  if (spentSince(t0) > 2.5) { note("stopped at the spend ceiling"); break; }
  if (turn === 4) {
    ahead = 86_400_000;
    note("the client is away; the desk's clock moves on 24 hours");
  }
  const words = await answerAs(last);
  since = Date.now();
  await say(words);
  if (turn === 1) {
    await sleep(6);
    await say("are you there?");
  }
  if (turn === 2) {
    await sleep(5);
    await say("Sorry, change that: we close Mondays, not Fridays.");
  }
  last = await answered(since);
}
if (await ready()) {
  const r = await act({ kind: "approve", client: CLIENT,
    service: "website" }, () => undefined, () => true);
  note(r.ok ? "the list is approved: the interview is finished"
    : `approval refused: ${r.code} ${r.message}`);
} else note("NOT finished: no list to approve");
const kept = await engine.turns(CLIENT, "website");
note(`${kept.length} turns on the record; spent $${
  spentSince(t0).toFixed(2)}`);
fs.writeFileSync(path.join(out, "record.txt"), kept
  .map((t) => `${t.from}: ${t.text}`).join("\n\n"));
await w.kit.close();
process.exit(0);
