// Applies a list of operations to the client-zero job (LEDGER 4ki):
// the real file host, the real job services, the real contract check.
// Usage: node --import tsx lab/client-zero/job.ts <ops.json>
// Ops are objects with an "op" field; see the cases below.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  marketingClientFolder, marketingFileCost, marketingFileOrderFile,
  marketingFileReview, marketingFileTest, marketingLogEvent,
  marketingOpenJob, marketingSaveVersion, marketingStartJobStep,
  marketingRaisePoint, marketingAnswerPoint, marketingClosePoint,
  marketingCloseStep, marketingFolderTree, type MarketingJobEnv,
} from "../../packages/marketing/src/marketing/index";
import {
  AGENCY_VAT_BP, createFlow, loadTexts, scriptedPay, scriptedProof,
  storeBook, storeStudyFee, storeTiers,
} from "../../packages/signup/src";
import { openFileHost, writeClientFolder } from "../../packages/host-file/src";

const HERE = import.meta.dirname;
const HOST = process.env.CZ_HOST ?? "/home/user/cz-host";
const STATE = process.env.CZ_STATE ?? join(HERE, "state.json");
const TREE = process.env.CZ_TREE ?? join(HERE, "tree");
const clock = () => new Date();
const iso = () => clock().toISOString();
type Op = Record<string, any>;
const agent = (id: string) => ({ kind: "agent", id }) as const;
const uid = () => crypto.randomUUID();

async function host() {
  const r = await openFileHost(HOST);
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

async function init(h: Awaited<ReturnType<typeof host>>) {
  const supplier = { issuer: "operator-own", tradeName: "Example Agency",
    address: "Placeholder address", contact: "placeholder@example.test",
    taxNumber: "100000000000003", placeholder: true };
  const proof = scriptedProof(() => clock().getTime());
  const texts = loadTexts(join(HERE, "../../packages/signup/texts"));
  const flow = createFlow({ book: storeBook(h.ports.store,
    h.capabilities.billing), proof: proof.port, pay: scriptedPay().port,
  supplier, texts, now: clock, vatBp: AGENCY_VAT_BP, strictJobs: true,
  tiers: storeTiers(h.ports.store, clock),
  studyFee: storeStudyFee(h.ports.store, supplier.issuer) });
  const email = "client-zero@example.test";
  const s = await flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await flow.confirm(s.proof, proof.sent.at(-1)!.code);
  const c = await flow.complete({ email, business: "MubinFlow",
    terms: texts.terms.version, privacy: texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  const env: MarketingJobEnv = { store: h.ports.store, now: iso };
  const j = await marketingOpenJob(env, { client: c.client,
    kind: "website", title: "Website for MubinFlow (client zero)",
    by: { kind: "person", id: "owner" } });
  if (!j.ok) throw new Error(JSON.stringify(j));
  const st = { client: c.client, number: c.number, job: j.job.number };
  writeFileSync(STATE, JSON.stringify(st, null, 2));
  return st;
}

function must(what: string, r: { ok: boolean }) {
  if (!r.ok) throw new Error(`${what}: ${JSON.stringify(r)}`);
  return r;
}

async function apply(env: MarketingJobEnv, st: any, o: Op) {
  const { client, job } = st;
  const key = () => ({ client, job, artifact: o.artifact, kind: o.kind,
    role: o.role, round: o.round });
  const by = agent(o.by ?? o.role ?? "account-manager");
  switch (o.op) {
    case "orderfile": return must(o.op, await marketingFileOrderFile(env, {
      client, jobNumber: job, version: o.version, at: iso(),
      by: agent("account-manager"), sections: o.sections }));
    case "start": return must(o.op, await marketingStartJobStep(env, key(),
      by, o.model ?? "claude-sonnet-5-5", o.orderFileVersion));
    case "point": return must(o.op, await marketingRaisePoint(env, key(),
      by, { id: o.id, text: o.text, rule: o.rule, kind: o.pkind,
        section: o.section, raisedBy: o.raisedBy, round: o.pround }));
    case "answer": return must(o.op, await marketingAnswerPoint(env, key(),
      agent(o.maker), o.id, o.answer));
    case "close": return must(o.op, await marketingClosePoint(env, key(),
      by, o.id, o.how));
    case "closestep": return must(o.op, await marketingCloseStep(env,
      key(), by, o.verdict));
    case "save": {
      const doc = JSON.parse(readFileSync(resolve(o.file), "utf8"));
      return must(o.op, await marketingSaveVersion(env, agent(o.maker),
        { ...doc, client, jobNumber: job,
          ...(o.period ? { period: o.period } : {}),
          envelope: { ...doc.envelope, client } }));
    }
    case "review": return must(o.op, await marketingFileReview(env, {
      id: uid(), client, jobNumber: job, artifact: o.artifact,
      version: o.version, reviewer: o.reviewer, verdict: o.verdict,
      summary: o.summary, at: iso() }));
    case "test": return must(o.op, await marketingFileTest(env, {
      id: uid(), client, jobNumber: job, scenario: o.scenario,
      expected: o.expected, actual: o.actual, passed: o.passed,
      costUsd: o.costUsd ?? 0, by, at: iso() }));
    case "log": return must(o.op, await marketingLogEvent(env, { client, job,
      kind: o.kind, by, ...(o.step ? { step: o.step } : {}),
      what: o.what }));
    default: throw new Error(`unknown op ${o.op}`);
  }
}

async function main() {
  const arg = process.argv[2];
  const h = await host();
  try {
    const st = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8"))
      : await init(h);
    const env: MarketingJobEnv = { store: h.ports.store, now: iso };
    const ops: Op[] = arg && arg !== "tree"
      ? JSON.parse(readFileSync(resolve(arg), "utf8")) : [];
    for (const o of ops) {
      try { await apply(env, st, o); console.log("ok", o.op,
        o.artifact ?? "", o.id ?? ""); } catch (e) {
        console.error("FAILED", JSON.stringify(o).slice(0, 200),
          String((e as Error).message).slice(0, 600));
        process.exitCode = 1; break;
      }
    }
    await writeClientFolder(h.ports.store, TREE, st.client);
    const all = await marketingClientFolder(h.ports.store, st.client);
    if (all.ok) console.log(marketingFolderTree(all.files));
  } finally { await h.close(); }
}
await main();
