// One rehearsal of the intake chat (LEDGER 5bw, 4kg): the real chat
// loop, agents and looker on the signed-in Claude client, and a second
// model that plays the client and is told only to answer. Invented
// businesses only. Run from packages/runner:
//   NODE_USE_ENV_PROXY=1 node --import tsx \
//     ../../lab/w-real-material/rehearse.ts <persona-id|invented.json#n>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  marketingIntakeChat, marketingMemoryHost,
} from "../../packages/marketing/src/marketing";
import {
  newStats, runnerIntakeAgent, runnerIntakeLooker, runnerIntakeReviewer,
  sdkSession,
} from "../../packages/runner/src";
import { askSide } from "./side";
import { drawFiles } from "./render";
import { PERSONAS } from "./personas";
import type { Persona } from "./types";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const OUT = path.join(ROOT, "docs", "verification");
const MODEL = "claude-sonnet-5-6";
const MAX = Number(process.env["MAX_TURNS"] ?? "30");
const arg = process.argv[2] ?? "";

function persona(): Persona {
  const [file, n] = arg.split("#");
  const found = n === undefined ? PERSONAS.find((p) => p.id === arg)
    : (JSON.parse(readFileSync(path.join(HERE, file!), "utf8")) as
      Persona[])[Number(n)];
  if (!found) throw new Error(`no persona ${arg}`);
  return found;
}

const Say = z.object({ say: z.string(), upload: z.array(z.string())
  .optional() });
const who = persona();
const rules = [`You are a client of a marketing agency, in a chat with `
  + `it. ${who.persona}`, "Only answer what you are asked, briefly, as a "
  + "busy owner would (one or two sentences). Do not volunteer things. "
  + "Do not help the agency do its job. When asked to confirm the list, "
  + "say yes.", who.files.length ? `Files you hold: ${who.files.map((f) =>
    f.name).join(", ")}. To send, name them in \`upload\`.`
  : "You hold no files."].join("\n\n");

const session = sdkSession();
const stats = newStats();
const limits = { maxTurns: 12, maxSeconds: 300, maxCostMicros: 2_000_000 };
const cfg = { root: ROOT, session, model: MODEL, limits };
const lines: string[] = [`REHEARSAL ${who.id} (${who.service})`,
  `PLAYED BY: a second model told only to answer. ${who.persona}`, ""];
const log = (who2: string, t: string) => lines.push(`${who2}: ${t}`, "");

const host = marketingMemoryHost({ start: new Date().toISOString() });
const reviewer = runnerIntakeReviewer(cfg, stats);
const files = await drawFiles(who.files);
const chat = marketingIntakeChat({ ports: host.ports,
  agent: runnerIntakeAgent(cfg, stats),
  looker: runnerIntakeLooker(cfg, stats),
  reviewer: async (i) => {
    const v = await reviewer(i);
    log("(stranger's check)", JSON.stringify(v));
    return v;
  } });
const ref = who.service === "website" ? "rehearsal"
  : `rehearsal/${who.service}`;
let r: Awaited<ReturnType<typeof chat.start>> = await chat.start({
  client: "rehearsal", order: `rehearsal-${who.id}`, service: who.service });
let failed = 0;
for (let n = 0; n < MAX; n++) {
  if (!r.ok) {
    log("(refused)", `${r.code}: ${r.message}`);
    if (++failed > 2) break;
    r = await chat.resume(ref) as typeof r;
    continue;
  }
  log("AGENT", r.say);
  if (r.state.ready) break;
  const talk = r.state.turns.map((t) => `${t.from}: ${t.text}`).join("\n");
  const c = await askSide(session, rules, `The chat so far:\n${talk}\n\n`
    + "Your answer.", Say);
  const up = (c.upload ?? []).filter((f) => files.has(f));
  log("CLIENT", c.say + (up.length ? ` [sends ${up.join(", ")}]` : ""));
  r = (up.length ? await chat.upload(ref, up.map((name) =>
    ({ name, bytes: files.get(name)! })), c.say)
    : await chat.reply(ref, c.say)) as typeof r;
}
const held = await chat.state(ref);
if (held.ok) {
  const s = held.record;
  const yes = s.ready ? await chat.confirm(ref, "yes") : null;
  log("(end)", `ready=${s.ready} confirm=${yes ? yes.ok : "not offered"}`);
  log("(password in the chat record)", String(JSON.stringify(s)
    .includes("Mango-Falcon")));
  lines.push("NEEDS:", ...(s.needs ?? []).map((x) => `- [${x.status}${
    x.must ? ", must" : ""}, ${x.way}] ${x.what} (${x.step})${x.around
    ? ` / round: ${x.around}` : ""}`), "", "MATERIALS:",
  ...(s.materials ?? []).map((m) => `- ${m.name} -> ${m.need} (${
    m.source})`), "", "LOOKED:", ...s.uploads.map((u) =>
    `- ${u.name}: ${u.summary.slice(0, 200)}`));
}
lines.push("", `CALLS ${stats.calls}, failed ${stats.failed}`);
mkdirSync(OUT, { recursive: true });
// the invented password never goes into a filed record
const safe = lines.join("\n").replace(/Mango-Falcon-[0-9]+!/g,
  "[invented password]");
writeFileSync(path.join(OUT, `w-real-material-${who.id}.txt`), `${safe}\n`);
console.log(`done ${who.id}`);
