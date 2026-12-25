// Live proof (LEDGER 4ml, 4kg): the real project manager and the real
// account manager (Claude Sonnet, never Opus) take one realistic case, a
// salon that buys a website, a logo with identity and social package 1,
// through the real tool host; then the coded quote and the coded order
// flow price it. No Gemini. Run from packages/marketing:
//   node --import tsx ../../lab/w-price-truth/live-run.ts <out-dir>
// Claude calls are not metered by tools/lib/usage.mjs (an SDK session);
// the cost is the SDK's own figure, held to a cap here.
import {
  existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_ARTIFACTS } from "../../packages/contract/src";
import { marketingBilling } from "../../packages/marketing/src/marketing";
import {
  createRunner, serviceIds, sdkSession,
} from "../../packages/runner/src";
import type { ModelSession, RunEvent } from "../../packages/runner/src/types";
import {
  marketingProposalPrice, marketingChangeOrderPrice,
} from "../../packages/engine/src/marketing";
import {
  CLIENT, PERIOD, m2aRig, runFor, storeDoc,
} from "../../packages/marketing/tests/marketing/services/m2a-kit";
import { rig as billingRig, uid }
  from "../../packages/marketing/tests/marketing/services/kit";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../..");
const OUT = process.argv[2] ?? "/tmp/price-truth-live";
const CAP_USD = 1;
const RUN_CAP_MICROS = Number(process.env["PT_RUN_CAP"] ?? 250_000);
const MODEL = "claude-sonnet-5-5";
mkdirSync(`${OUT}/jobs/internal/INT-price-truth/order-file`,
  { recursive: true });
writeFileSync(`${OUT}/jobs/internal/INT-price-truth/order-file/cap.json`,
  JSON.stringify({ capUsd: CAP_USD }));
process.env["MF_JOBS_ROOT"] = `${OUT}/jobs`;

// the step's key: a cost model is kept per event (cadence on-event)
const SALON = "Noor Salon (fictional), a hair salon in Sharjah. The client "
  + "bought three things in one order: a website (once), a logo with full "
  + "identity (once) and social media package 1 (a month: each week one "
  + "static post, one carousel, one motion-graphics reel and one "
  + "cinematic reel, four weeks, English and Arabic).";

const sonnet = (base: ModelSession): ModelSession => ({
  run: (r) => base.run({ ...r, model: MODEL }) });

let spent = Number(process.env["PT_PRIOR"] ?? 0);
let n = 0; // run ids are unique across the runs of this script

/** A copy of the repository's agent files with every model set to
 * Sonnet (no sub-session runs Opus, LEDGER 4ge): the account manager's
 * file names Opus, and the runner prices and limits a run by the file. */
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
const log: string[] = [];
const say = (s: string) => { log.push(s); console.log(s); };

async function live(r: Awaited<ReturnType<typeof m2aRig>>, agent: string,
  kind: string, artifact: string, todo: string, tag: string,
  key?: string) {
  const only = process.env["PT_ONLY"];
  if (process.env["PT_SKIP_LIVE"] || (only && !tag.includes(only))) {
    say(`${tag}: skipped (PT_SKIP_LIVE)`);
    return { said: [] as string[], calls: [] as string[], cost: 0 };
  }
  const left = CAP_USD * 1e6 - spent;
  if (left < 100_000) {
    say(`${tag}: not run, the USD ${CAP_USD} cap is nearly spent`);
    return { said: [] as string[], calls: [] as string[], cost: 0 };
  }
  const run = await runFor(r, agent, kind, artifact, 1,
    key === undefined ? {} : { key });
  n += 100;
  const task = { ...run.task, todo } as never;
  const events: RunEvent[] = [];
  const hex = (x: number) => x.toString(16).padStart(12, "0");
  const runner = createRunner({ root: sonnetRoot(), services: serviceIds(sonnetRoot()),
    session: sonnet(sdkSession(process.env["MARKETING_RUNNER_CLAUDE"])),
    clock: r.ports.clock as never,
    limits: { maxTurns: 40, maxSeconds: 600, maxCostMicros: Math.min(RUN_CAP_MICROS, left) },
    sink: { event: (e: RunEvent) => { events.push(e); } },
    ids: () => `00000000-0000-4000-8000-${hex(n += 1)}` });
  const res = await runner.run(CLIENT, { task, tools: run.host as never });
  if (!res.ok) say(`${tag}: REFUSED ${JSON.stringify(res).slice(0, 300)}`);
  const end = events.find((e) => e.kind === "end");
  const start = events.find((e) => e.kind === "start");
  const cost = end?.kind === "end" ? end.costMicros : 0;
  spent += cost;
  const said = events.filter((e) => e.kind === "message"
    && e.role === "assistant").map((e) => (e as { text: string }).text);
  const calls = events.filter((e) => e.kind === "tool-call"
    || (e as { kind: string }).kind === "tool").map((e) => JSON.stringify(e)
    .slice(0, 400));
  writeFileSync(`${OUT}/${tag}-events.json`, JSON.stringify(events, null, 1));
  say(`${tag}: model ${start?.kind === "start" ? start.model : "?"}, turns ${
    end?.kind === "end" ? end.turns : "?"}, USD ${(cost / 1e6).toFixed(4)}, `
    + `end ${end?.kind === "end" ? end.reason : "?"}`);
  return { said, calls, cost };
}

async function seeded() {
  const x = await m2aRig();
  for (const a of ["generation-plan", "production-plan"]) {
    const by = MARKETING_ARTIFACTS.find((y) => y.id === a)!.signOff!;
    await storeDoc(x, a, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
  return x;
}
const r = await seeded();

// 1. The real project manager costs the order and submits the cost model.
// The first live run (project manager, USD 0.4392, 20 turns) wrote the
// document below; the harness had given the step no key, so the store
// refused it ("fails its schema at key"). The agent's own last submit is
// sent again here with the step's key, to the real tool host.
say("## 1. The project manager's own cost-model, sent to the real host");
const replay = process.env["PT_REPLAY"];
if (replay) {
  const ev = JSON.parse(readFileSync(replay, "utf8")) as {
    kind: string; name?: string; input?: unknown }[];
  const sub = ev.filter((e) => e.kind === "tool"
    && e.name === "artifact_submit").at(-1)!;
  const run1 = await runFor(r, "project-manager", "start", "cost-model", 1,
    { key: "k1" });
  const ans: any = await run1.host.call("artifact_submit",
    sub.input as never);
  say(`host answer: ${JSON.stringify(ans).slice(0, 300)}`);
}
const docs = await r.ports.store.list(CLIENT, "document");
const model = docs.ok ? docs.records.map((x) => x.record).filter(
  (d) => d.envelope.artifact === "cost-model") : [];
say(`stored cost-model versions: ${model.length}`);
if (model[0]) {
  writeFileSync(`${OUT}/cost-model.json`, JSON.stringify(model[0], null, 2));
  const b = model[0].body as any;
  say(`items: ${JSON.stringify(b.items)}`);
  say(`totals: ${JSON.stringify(b.totals)}`);
  // the managing director signs it off, so the account manager may read it
  for (const x of docs.ok ? docs.records : []) {
    if (x.record.envelope.artifact !== "cost-model") continue;
    const w = await r.ports.store.replace(CLIENT, "document", { ...x.record,
      envelope: { ...x.record.envelope, status: "signed-off",
        signOff: { by: "managing-director", date: "2026-12-17" } } } as never,
    x.version);
    say(`signed off: ${w.ok}`);
  }
}

// 2. A refusal the agent meets: an item the owner has not priced.
say("## 2. The project manager is asked for an unpriced item, live");
const probe = await live(await seeded(), "project-manager", "start", "cost-model",
  `${SALON}\n\nThe client also asks for 200 printed poster flyers. Add them `
  + "to a cost-model with artifact_submit (as draft) and say what the host "
  + "answers; do not invent a price. The cost of the print job is AED 1,200.",
  "2-unpriced-probe");
say(`probe said: ${(probe.said.at(-1) ?? "").replace(/\s+/g, " ").slice(0, 600)}`);

// 3. The real account manager writes the client's quote from the model.
say("## 3. The account manager, live");
const am = await live(r, "account-manager", "start", "agency-recommendation",
  `${SALON}\n\nThe project manager's cost-model for this order is stored. `
  + "Read it (artifact_read) and write the client's "
  + "quote as your final message, in plain words, not a document: each item "
  + "with its price in AED, the total, no VAT, and nothing about cost, "
  + "margin or how prices are set. Prices are the owner's fixed table only; "
  + "if an item has no price say 'no price: the owner sets it'. Do not "
  + "submit anything.", "3-account-manager");
say(`quote text: ${(am.said.at(-1) ?? "").replace(/\s+/g, " ").slice(0, 900)}`);

// 4. The coded quote: fixed prices, cost and margin, no multiplier.
say("## 4. The coded quote (engine)");
const b = (model[0]?.body ?? { lines: [], items: [] }) as any;
const rate = { aedPerUsd: "3.6725", date: "2026-12-17", source: "peg" } as never;
const pieces = (item: string) => b.lines.filter((l: any) => l.item === item)
  .map((l: any, i: number) => ({ id: `${item}-${i}`, resizeMicros: 0,
    platforms: 1, generateMicros: Math.round(Number(l.cost) / 3.6725
      * 1_000_000) }));
const quote = marketingProposalPrice({ rate, items: [
  { item: "website", pieces: pieces("website") },
  { item: "logo-identity", pieces: pieces("logo-identity") },
  { item: "social-package-1", pieces: pieces("social-package-1") }] });
say(JSON.stringify(quote));
say(JSON.stringify(marketingProposalPrice({ rate, items: [
  { item: "poster-print", pieces: [] }] })));
say(JSON.stringify(marketingChangeOrderPrice({ rate, priceFils: 0 })));

// 5. The coded order flow prices the website and the logo.
say("## 5. The service-order flow (coded)");
const HASH = "c".repeat(64);
const br = await billingRig();
const billing = marketingBilling(br.ports, br.host.capabilities.billing,
  br.settings, { serviceTerms: () => ({ version: "svc-1",
    wordingHash: HASH }) });
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-17", lines: [{ label: "routes", count: 2 }] };
const scope = { markName: "Noor", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"], pageCount: 5 };
for (const [n, route] of [[10, "website"], [11, "logo"], [12, "profile"]] as
  const) {
  const e: any = await billing.orderEstimate({ session: br.owner,
    client: br.client, id: uid(n), route, inquiry: "brief-1", scope: route
    === "profile" ? { sector: "salon", pageCount: 4, languages: ["en"],
      kitItems: ["card"] } : scope, sheet });
  say(`${route}: ${e.ok ? `price AED ${e.order.estimate.price}` : `${
    e.code}: ${e.message}`}`);
}

say(`total Claude cost USD ${(spent / 1e6).toFixed(4)} (cap USD ${CAP_USD})`);
writeFileSync(`${OUT}/live-run.txt`, log.join("\n") + "\n");
void PERIOD;
