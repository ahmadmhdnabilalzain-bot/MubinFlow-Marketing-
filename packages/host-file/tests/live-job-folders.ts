// The live run of LEDGER 4kg for the job folders: the real sign-up
// flow on the file host in a scratch folder, a website job with a
// point raised, answered and closed, a version, a review, a test run
// and a cost, then a second job. Prints the tree and the history.
// Usage: node --import tsx live-job-folders.ts <scratch-folder>
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  marketingFixture, marketingFolderTree, marketingJobFolder,
  marketingLogEvent, marketingOpenJob, marketingSaveVersion,
  marketingStartJobStep, marketingRaisePoint, marketingAnswerPoint,
  marketingClosePoint, marketingCloseStep, marketingFileReview,
  marketingFileTest, marketingFileCost, marketingFileOrderFile,
  marketingClientFolder,
  type MarketingJobEnv, type MarketingStepKey,
} from "@payroll/marketing/marketing";
import {
  AGENCY_VAT_BP, createFlow, loadTexts, scriptedPay, scriptedProof,
  storeBook, storeStudyFee, storeTiers,
} from "../../signup/src";
import { openFileHost, writeClientFolder } from "../src";

const arg = process.argv[2];
if (!arg) throw new Error("give a scratch folder outside the repository");
const scratch: string = arg;
let tick = 0;
const clock = () => new Date(Date.UTC(2026, 11, 16, 9, 0, tick++));
const iso = () => clock().toISOString();
const checks: { what: string; want: string; got: string; ok: boolean }[] = [];
const expect = (what: string, want: unknown, got: unknown) => {
  const [w, g] = [JSON.stringify(want), JSON.stringify(got)];
  checks.push({ what, want: w, got: g, ok: w === g });
};
const uid = (n: number) =>
  `00000000-0000-4000-8000-${(0xb00000 + n).toString(16).padStart(12, "0")}`;
const agent = (id: string) => ({ kind: "agent", id }) as const;

async function signUp(host: Awaited<ReturnType<typeof openHost>>) {
  const supplier = { issuer: "operator-own", tradeName: "Example Agency",
    address: "Placeholder address", contact: "placeholder@example.test",
    taxNumber: "100000000000003", placeholder: true };
  const proof = scriptedProof(() => clock().getTime());
  const flow = createFlow({
    book: storeBook(host.ports.store, host.capabilities.billing),
    proof: proof.port, pay: scriptedPay().port, supplier,
    texts: loadTexts(join(import.meta.dirname, "../../signup/texts")),
    now: clock, vatBp: AGENCY_VAT_BP, strictJobs: true,
    tiers: storeTiers(host.ports.store, clock),
    studyFee: storeStudyFee(host.ports.store, supplier.issuer) });
  const email = "owner@example.test";
  const s = await flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await flow.confirm(s.proof, proof.sent.at(-1)!.code);
  const texts = loadTexts(join(import.meta.dirname, "../../signup/texts"));
  const c = await flow.complete({
    mobile: "0500000001", proof: s.proof,
    email, business: "Dune Bakery",
    terms: texts.terms.version, privacy: texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c;
}

async function openHost() {
  const r = await openFileHost(join(scratch, "host"));
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

const must = async <T extends { ok: boolean }>(what: string,
  p: Promise<T>): Promise<T> => {
  const r = await p;
  expect(what, true, r.ok);
  if (!r.ok) console.error(what, JSON.stringify(r));
  return r;
};

async function websiteJob(host: Awaited<ReturnType<typeof openHost>>,
  client: string) {
  const env: MarketingJobEnv = { store: host.ports.store, now: iso };
  const opened = await must("open website job", marketingOpenJob(env,
    { client, kind: "website", title: "Website for Dune Bakery",
      order: uid(1), by: { kind: "client", id: "owner" } }));
  const job = opened.ok ? opened.job.number : "";
  expect("website job number", "C-0001-J001", job);
  await must("service order carries job and title",
    host.ports.store.create(client, "service-order", { id: uid(1), client,
      jobNumber: job, title: "Website for Dune Bakery", route: "website",
      state: "inquiry", inquiry: "brief-1", roundsUsed: 0, changes: [],
      openedAt: iso() }));
  const refused = await host.ports.store.create(client, "task", { id: uid(2),
    client, agent: "copywriter", artifact: "copy-deliverable",
    step: "draft", todo: "Write the page copy.", builtFrom: [],
    period: "2026-12-01-31d", version: 1, state: "queued", createdAt: iso() });
  expect("task with no job is refused", "invalid-record",
    refused.ok ? "ok" : refused.code);
  return { env, job };
}

async function loop(env: MarketingJobEnv, client: string, job: string) {
  const rev = agent("quality-reviewer"), maker = agent("client-onboarding");
  const key: MarketingStepKey = { client, job, artifact: "onboarding-pack",
    kind: "review", role: "quality-reviewer", round: 1 };
  await must("order file version 1 filed", marketingFileOrderFile(env,
    { client, jobNumber: job, version: 1, at: iso(),
      by: agent("account-manager"),
      sections: { "client-brief": ["onboarding-pack v1"],
        "business-read": ["business read v1"],
        assessments: ["assessment-website v1", "assessment-copy v1"],
        "research-dossier": ["research dossier v1"],
        "competitor-watch": ["competitor watch v1"],
        "site-captures": ["capture of the current site"] } }));
  await must("step started",
    marketingStartJobStep(env, key, rev, "sonnet-5.5", 1));
  await must("point raised", marketingRaisePoint(env, key, rev, { id: "P1",
    text: "The access list names no owner for the domain.",
    rule: "onboarding pack: every access has an owner", kind: "blocking",
    section: "access", raisedBy: "quality-reviewer", round: 1 }));
  const early = await marketingCloseStep(env, key, rev, "approved");
  expect("step cannot close with a blocking point open", "refused",
    early.ok ? "ok" : early.code);
  await must("point answered", marketingAnswerPoint(env, key, maker, "P1",
    "Added the domain owner, the client owner, to the access list."));
  await must("point closed", marketingClosePoint(env, key, rev, "P1",
    "fixed"));
  await must("step closed", marketingCloseStep(env, key, rev, "approved"));
}

async function filings(env: MarketingJobEnv, client: string, job: string) {
  const doc = marketingFixture("stored-document") as
    { envelope: Record<string, unknown> };
  await must("version saved", marketingSaveVersion(env,
    agent("client-onboarding"), { ...doc, client, jobNumber: job,
      envelope: { ...doc.envelope, client } }));
  await must("review filed", marketingFileReview(env, { id: uid(10),
    client, jobNumber: job, artifact: "onboarding-pack", version: 1,
    reviewer: "quality-reviewer", verdict: "approved",
    summary: "Every access has an owner; the pack is clear.", at: iso() }));
  await must("test run filed", marketingFileTest(env, { id: uid(11), client,
    jobNumber: job, scenario: "Open the pack as the client owner",
    expected: "Every access shows its owner",
    actual: "Every access shows its owner", passed: true, costUsd: 0,
    by: agent("quality-reviewer"), at: iso() }));
  const cost = marketingFixture("cost-entry");
  await must("cost filed", marketingFileCost(env, agent("client-onboarding"),
    { ...cost, id: uid(12), client, jobNumber: job } as never));
  for (const [kind, what] of [["sign-off", "Signed off by the account manager"],
    ["client-approval", "Approved by the client owner"],
    ["delivered", "Delivered to the client"]] as const) {
    await must(kind, marketingLogEvent(env, { client, job, kind,
      by: kind === "client-approval" ? { kind: "client", id: "owner" }
        : agent("account-manager"), what }));
  }
}

async function main() {
  const host = await openHost();
  const c = await signUp(host);
  expect("client number", "C-0001", c.number);
  const { env, job } = await websiteJob(host, c.client);
  await loop(env, c.client, job);
  await filings(env, c.client, job);
  const second = await must("open social media job", marketingOpenJob(env,
    { client: c.client, kind: "social-media",
      title: "Social media, first month",
      by: { kind: "client", id: "owner" } }));
  expect("second job number", "C-0001-J002",
    second.ok ? second.job.number : "");
  const root = join(scratch, "tree");
  await writeClientFolder(host.ports.store, root, c.client);
  const all = await marketingClientFolder(host.ports.store, c.client);
  const one = await marketingJobFolder(host.ports.store, c.client, job);
  const disk = (await readFile(join(root, "clients/C-0001/jobs",
    `${job}-website`, "history.jsonl"), "utf8")).trim().split("\n");
  expect("history lines on disk", 14, disk.length);
  await host.close();
  const again = await openHost();
  const back = await marketingClientFolder(again.ports.store, c.client);
  expect("tree after closing and reopening the host", true,
    JSON.stringify(back.ok && back.files)
      === JSON.stringify(all.ok && all.files));
  await again.close();
  report(all.ok ? all.files : [], one.ok ? one.files : []);
  if (checks.some((x) => !x.ok)) process.exitCode = 1;
}

function report(all: { path: string; content?: string }[],
  one: { path: string; content?: string }[]) {
  const hist = one.find((f) => f.path.endsWith("/history.jsonl"));
  console.log("## Folder tree (written to disk)\n\n```");
  console.log(marketingFolderTree(all));
  console.log("```\n\n## History of C-0001-J001-website\n\n```");
  for (const l of (hist?.content ?? "").trim().split("\n")) {
    const e = JSON.parse(l);
    console.log(`${String(e.seq).padStart(2)}  ${e.at}  ${e.kind.padEnd(16)}`
      + ` ${e.by.kind}:${e.by.id}  ${e.what}`);
  }
  console.log("```\n\n## Expected and actual\n\n| Check | Expected | Actual |"
    + " Result |\n|---|---|---|---|");
  for (const x of checks) {
    console.log(`| ${x.what} | \`${x.want}\` | \`${x.got}\` | `
      + `${x.ok ? "pass" : "FAIL"} |`);
  }
}

await main();
