// Plants one fault at a time in the source, runs the tests that must
// catch it, records what they said, and puts the file back. A fault
// that no test catches is reported as MISSED and fails the script.
// Run: node lab/w-adjust-guide/faults/run-faults.mjs
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const M = "packages/marketing";
const D = "packages/domain-connect";
const CHAT = `${M}/tests/marketing/adjust-chat.test.ts`;
const WEB = "apps/web";
const ROUTE = `${WEB}/tests/job-change.test.ts`;
const GUIDE = `${D}/tests/guide-build.test.ts`;
const FAULTS = [
  ["A1 a change is asked with no build", `${M}/src/marketing/services/job-adjust.ts`,
    "if (built === 0)", "if (false as boolean)", M, CHAT],
  ["A2 a change is asked after the client approved", `${M}/src/marketing/services/job-adjust.ts`,
    "if (ap.records.length > 0) return", "if (false as boolean) return", M, CHAT],
  ["A3 a second free round is allowed", `${M}/src/marketing/services/job-adjust.ts`,
    "if (!paid && free >= allowed)", "if (false as boolean)", M, CHAT],
  ["B1 three free rounds, not one", `${M}/src/marketing/services/job-adjust.ts`,
    "MARKETING_ADJUSTMENT_ROUNDS = 1;", "MARKETING_ADJUSTMENT_ROUNDS = 3;", M, CHAT],
  ["B2 vague feedback starts a round", `${M}/src/marketing/services/adjust-chat.ts`,
    "if (c.verdict === \"clarify\") return", "if (false as boolean) return", M, CHAT],
  ["B3 a rework is taken as a revision", `${M}/src/marketing/services/adjust-chat.ts`,
    "return c.verdict === \"start\" ? { route: \"revision\" }", "return true as boolean ? { route: \"revision\" }", M, CHAT],
  ["B4 an unpaid change order opens a round", `${M}/src/marketing/services/job-change-order.ts`,
    "if (got.record.state !== \"paid\") return marketingRefuse(\"unpaid\",", "if (false as boolean) return marketingRefuse(\"unpaid\",", M, CHAT],
  ["B5 an order that is not paid pays a change order", `${M}/src/marketing/services/job-change-order.ts`,
    "if (o.record.state !== \"paid\") return", "if (false as boolean) return", M, CHAT],
  ["B6 an order at another price pays it", `${M}/src/marketing/services/job-change-order.ts`,
    "if (o.record.netFils !== r.priceFils) {", "if (false as boolean) {", M, CHAT],
  ["B7 a paid round uses up the free one", `${M}/src/marketing/services/job-adjust.ts`,
    "const free = all.filter((r) => !r.record.paidBy).length;", "const free = all.length;", M, CHAT],
  ["A4 a confirmation with nothing said back is taken", `${M}/src/marketing/services/adjust-chat.ts`,
    "if (t.confirmed === true && !pending) {", "if (false as boolean) {", M, CHAT],
  ["A5 two requests in one confirmed message", `${M}/src/marketing/services/adjust-chat.ts`,
    "if (t.confirmed === true) return \"one request for each confirmed \"", "if (false as boolean) return \"one request for each confirmed \"", M, CHAT],
  ["A6 the request is not said back word for word", `${M}/src/marketing/services/adjust-chat.ts`,
    "if (!say.toLowerCase().includes(r.toLowerCase())) {", "if (false as boolean) {", M, CHAT],
  ["A7 the request is recorded when said back, not when confirmed", `${M}/src/marketing/services/adjust-chat.ts`,
    "if (t.confirmed === true && st.pending) {", "if (t.request !== undefined) {", M, CHAT],
  ["A8 the round is done without the reviewer's step", `${M}/src/marketing/services/job-adjust.ts`,
    "  const rev = await marketingStartJobStep(env,\n    key(k, \"review\", MARKETING_BUILD_REVIEWER),\n    { kind: \"agent\", id: MARKETING_BUILD_REVIEWER }, \"sonnet\", 1);\n  return rev.ok ? marketingOk() : rev;",
    "  return marketingOk();", M, CHAT],
  ["A9 a reviewer who asks for changes still closes the round", `${M}/src/marketing/services/job-adjust.ts`,
    "if (verdict !== \"approved\") return marketingOk({ backToClient: false });", "", M, CHAT],
  ["C0 a zero or missing quote is accepted", `${M}/src/marketing/services/job-change-order.ts`,
    "by: MarketingJobBy, priceFils: number): A<{ priceFils: number }> {\n  if (!Number.isSafeInteger(priceFils) || priceFils < 1) {", "by: MarketingJobBy, priceFils: number): A<{ priceFils: number }> {\n  if (false as boolean) {", M, CHAT],
  ["C1 the order that paid for a job pays a change order", `${M}/src/marketing/services/job-change-order.ts`,
    "if (jobs.records.some((j) => j.record.order === orderId)) {", "if (false as boolean) {", M, CHAT],
  ["C2 any order of the right amount pays a change order", `${M}/src/marketing/services/job-change-order.ts`,
    "if (orderId !== marketingChangeOrderOrderId(k.job, k.n)) {", "if (false as boolean) {", M, CHAT],
  ["C3 an order made before the quote pays it", `${M}/src/marketing/services/job-change-order.ts`,
    "if (!r.quotedAt || o.record.createdAt < r.quotedAt) {", "if (false as boolean) {", M, CHAT],
  ["C4 a failed read of the change orders lets the payment through", `${M}/src/marketing/services/job-change-order.ts`,
    "    if (!all.ok) return \"the change orders could not be read\";\n    if (all.records.length > 0) return", "    if (all.ok && all.records.length > 0) return", M, CHAT],
  ["C5 a failed read of the approvals lets a change be asked", `${M}/src/marketing/services/job-adjust.ts`,
    "  if (!ap.ok) return unread;\n  if (ap.records.length > 0) return", "  if (ap.ok && ap.records.length > 0) return", M, CHAT],
  ["C6 a failed read of the rounds lets a change be asked", `${M}/src/marketing/services/job-adjust.ts`,
    "  if (!rounds.ok) return unread;\n  const all = rounds.records;", "  const all = rounds.ok ? rounds.records : [];", M, CHAT],
  ["W3 the order is made at another price than the quote", `${WEB}/src/server/job-change.ts`,
    "netFils: price, vat:", "netFils: price + 1, vat:", WEB, ROUTE],
  ["W4 pay sends the client to another order", `${WEB}/src/server/job-change.ts`,
    "orderId(job, n),\n    { success: back", "orderId(job, n + 1),\n    { success: back", WEB, ROUTE],
  ["W5 the route drops the payment link", `${WEB}/src/server/data/mine-job.ts`,
    "? { url: r.url } : {}) } : r;", ": {}) } : r;", WEB, ROUTE],
  ["W6 the chat of the page takes a change before a build", `${M}/src/marketing/services/job-adjust.ts`,
    "if (built === 0)", "if (false as boolean)", WEB, ROUTE],
  ["P1 a client may set a change order's price", `${WEB}/src/server/data/change-orders.ts`,
    "  if (bad) return bad;\n  const r = await (await change()).setChangePrice", "  const r = await (await change()).setChangePrice", WEB, ROUTE],
  ["P2 an agent or the client sets the price", `${M}/src/marketing/services/job-change-order.ts`,
    "if (by.kind !== \"person\") return Promise.resolve(marketingRefuse(\n    \"not-the-owner\"", "if (false as boolean) return Promise.resolve(marketingRefuse(\n    \"not-the-owner\"", M, CHAT],
  ["P3 the quote uses a default when the owner set no price", `${WEB}/src/server/job-change.ts`,
    "const price = have.record.ownerPriceFils;", "const price = have.record.ownerPriceFils ?? 1000;", WEB, ROUTE],
  ["P4 a price with three decimals is accepted", `${WEB}/src/server/job-change.ts`,
    "if (!/^\\d{1,7}(\\.\\d{1,2})?$/.test(aed.trim())) return fail(", "if (false as boolean) return fail(", WEB, ROUTE],
  ["G1 no task opens when the guide is refused", `${D}/src/guide-task.ts`,
    "const put = await env.store.create(client, \"guide-task\", task);\n  if (!put.ok) return put;", "", D, GUIDE],
  ["G2 a step with no cited page is accepted", `${D}/src/guide-check.ts`,
    "if (g.sources[s.source] === undefined) {", "if (false as boolean) {", D, GUIDE],
  ["G3 a page the agent did not read may be cited", `${D}/src/guide-check.ts`,
    "else if (!page) out.push(", "else if (false as boolean) out.push(", D, GUIDE],
  ["G4 an unchecked guide is served", `${D}/src/guide.ts`,
    "if (!g.checked) return { ok: false,", "if (false as boolean) return { ok: false,", D, GUIDE],
  ["G5 a step the checker is silent on counts as checked", `${D}/src/guide-build.ts`,
    "return { id: s.id, ok: x?.ok === true,", "return { id: s.id, ok: x?.ok !== false,", D, GUIDE],
  ["G6 three rounds, not two", `${D}/src/guide-task.ts`,
    "MARKETING_GUIDE_ROUNDS = 2;", "MARKETING_GUIDE_ROUNDS = 3;", D, GUIDE],
  ["G7 a guide the agent marks checked is accepted", `${D}/src/guide-check.ts`,
    "if (g.checked) out.push(", "if (false as boolean) out.push(", D, GUIDE],
  ["G8 the Arabic is served before the Arabic gate", `${D}/src/guide.ts`,
    "if (lang === \"ar\" && g.built && g.arabicApproved !== true) {", "if (false as boolean) {", D, GUIDE],
  ["G9 an unchecked task's draft is kept for the next client", `${D}/src/guide-task.ts`,
    ".filter((g) => g.checked && g.built === true) as Guide[];", ".filter((g) => g.built === true) as Guide[];", D, GUIDE],
];

const run = (pkg, file) => spawnSync("npx", ["vitest", "run",
  file.replace(`${pkg}/`, "")], { cwd: pkg, encoding: "utf8" });
const tail = (r) => {
  const t = `${r.stdout}${r.stderr}`;
  const fails = [...t.matchAll(/ FAIL +(.+)/g)].map((m) => m[1]);
  const sum = /Tests +([^\n]+)/.exec(t)?.[1] ?? "no summary";
  return { sum, fails: [...new Set(fails)] };
};

const out = ["# Planted faults (w-adjust-guide)", "",
  "Each fault is put in the source alone; the named test file is run; "
  + "the fault is then removed.", ""];
let missed = 0;
for (const [name, file, from, to, pkg, test] of FAULTS) {
  const orig = readFileSync(file, "utf8");
  if (orig.split(from).length !== 2) {
    out.push(`## ${name}`, "", `NOT PLANTED: pattern found ${
      orig.split(from).length - 1} times`, ""); missed++; continue;
  }
  writeFileSync(file, orig.replace(from, to));
  let r;
  try { r = tail(run(pkg, test)); } finally { writeFileSync(file, orig); }
  const caught = r.fails.length > 0;
  if (!caught) missed++;
  out.push(`## ${name}`, "", `file: ${file}`, `result with the fault: ${
    r.sum}`, caught ? "CAUGHT by:" : "MISSED", ...r.fails.map((f) =>
    `- ${f}`), "");
}
for (const [pkg, test] of [[M, CHAT], [D, GUIDE], [WEB, ROUTE]]) {
  out.push(`## Without any fault: ${test}`, "", tail(run(pkg, test)).sum, "");
}
writeFileSync("lab/w-adjust-guide/faults/faults.md", out.join("\n"));
console.log(out.join("\n"));
process.exit(missed ? 1 : 0);
