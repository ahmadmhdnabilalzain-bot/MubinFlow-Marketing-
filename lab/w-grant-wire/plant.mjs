// Plants one fault at a time (LEDGER 4kg, 4lc): edits the source, runs
// the tests named, records whether they FAIL (they must), restores the
// file, runs them again to see them pass. Writes faults.json.
// Run from the repository root: node lab/w-grant-wire/plant.mjs
import { execSync } from "node:child_process";
import fs from "node:fs";

const DC = "packages/domain-connect";
const F = [
  { rule: "token verify fail is refused", pkg: DC,
    file: `${DC}/src/cloudflare.ts`,
    from: 'return status === "active" ? { ok: true, value: true }',
    to: "return true ? { ok: true, value: true }",
    test: "tests/connect-cloudflare.test.ts" },
  { rule: "a zone the token does not reach is refused", pkg: DC,
    file: `${DC}/src/cloudflare.ts`,
    from: "return hit?.id ? { ok: true, value: { id: hit.id } }",
    to: 'return true ? { ok: true, value: { id: hit?.id ?? "z1" } }',
    test: "tests/connect-cloudflare.test.ts" },
  { rule: "a change outside the two records is refused", pkg: DC,
    file: `${DC}/src/site-rule.ts`,
    from: "return hit ? undefined : `only A", to: "return true ? undefined : `only A",
    test: "tests/site-rule.test.ts" },
  { rule: "mail record types are refused", pkg: DC,
    file: `${DC}/src/grant.ts`,
    from: 'const SITE_TYPES = new Set(["A", "AAAA", "CNAME"]);',
    to: 'const SITE_TYPES = new Set(["A", "AAAA", "CNAME", "MX", "TXT"]);',
    test: "tests/site-rule.test.ts" },
  { rule: "mail names are refused", pkg: DC,
    file: `${DC}/src/grant.ts`,
    from: "if (isMail({ type, name: c.name,",
    to: "if (false && isMail({ type, name: c.name,",
    test: "tests/site-rule.test.ts" },
  { rule: "an expired or revoked grant is refused", pkg: DC,
    file: `${DC}/src/grant.ts`,
    from: 'if (s !== "active") return { ok: false, refusal: `the grant is ${s}` };',
    to: "", test: "tests/connect-cloudflare.test.ts tests/site-rule.test.ts" },
  { rule: "the gate stands before every write", pkg: DC,
    file: `${DC}/src/connect-cloudflare.ts`,
    from: "if (!r.decision.ok) return { change: c, accepted: false,",
    to: "if (false) return { change: c, accepted: false,",
    test: "tests/connect-cloudflare.test.ts tests/structure.test.ts" },
  { rule: "the grant is revoked after success", pkg: DC,
    file: `${DC}/src/check.ts`,
    from: "const ended = check.passed && open ? marketingRevoke(g, now) : g;",
    to: "const ended = g;",
    test: "tests/connect-cloudflare.test.ts tests/check.test.ts" },
  { rule: "the grant is not revoked when the check fails", pkg: DC,
    file: `${DC}/src/check.ts`,
    from: "check.passed && open ? marketingRevoke",
    to: "open ? marketingRevoke",
    test: "tests/connect-cloudflare.test.ts tests/check.test.ts" },
  { rule: "our copy of the token is destroyed on success", pkg: DC,
    file: `${DC}/src/connect-cloudflare.ts`,
    from: "    await saveGrant(d.env, ended);\n    await forget(d, i, ref);",
    to: "    await saveGrant(d.env, ended);",
    test: "tests/connect-cloudflare.test.ts" },
  { rule: "the token never leaves in an error", pkg: DC,
    file: `${DC}/src/cloudflare.ts`,
    from: "token ? s.split(token).join(\"[token]\") : s;",
    to: "s;", test: "tests/connect-cloudflare.test.ts" },
  { rule: "GoDaddy: the agent has no route, the client says done", pkg: DC,
    file: `${DC}/src/route.ts`,
    from: "return { method: \"manual-steps\", provider: p, agentActs: false,",
    to: "return { method: \"manual-steps\", provider: p, agentActs: true,",
    test: "tests/route.test.ts" },
  { rule: "the web developer makes the grant's changes", pkg: "packages/marketing",
    file: "packages/marketing/src/marketing/services/step-agents.ts",
    from: '"dns-change": { verb: "makes", agent: "web-developer" }',
    to: '"dns-change": { verb: "makes", agent: "copywriter" }',
    test: "tests/marketing/step-agents.test.ts" },
  { rule: "the account manager receives the sign-up", pkg: "packages/signup",
    file: "packages/signup/src/flow.ts",
    from: 'receivedBy: marketingStepAgent("sign-up")',
    to: 'receivedBy: marketingStepAgent("guide")',
    test: "tests/step-agents.test.ts" },
  { rule: "the guide is served by the web developer", pkg: DC,
    file: `${DC}/src/hosting-next.ts`,
    from: 'const servedBy = marketingStepAgent("guide");',
    to: 'const servedBy = marketingStepAgent("sign-up");',
    test: "tests/agents.test.ts" },
];

const run = (pkg, test) => {
  try {
    const out = execSync(`npx vitest run ${test} 2>&1`,
      { cwd: pkg, encoding: "utf8", timeout: 300000 });
    return { failed: false, out };
  } catch (e) { return { failed: true, out: String(e.stdout ?? e) }; }
};
const tail = (s) => s.split("\n").filter((l) =>
  /FAIL|Tests |AssertionError|×/.test(l)).slice(0, 6);

const rows = [];
for (const f of F) {
  const src = fs.readFileSync(f.file, "utf8");
  if (src.split(f.from).length !== 2) {
    rows.push({ rule: f.rule, error: "fault text not found once" });
    continue;
  }
  const rel = f.test;
  fs.writeFileSync(f.file, src.replace(f.from, f.to));
  const planted = run(f.pkg, rel);
  fs.writeFileSync(f.file, src);
  const restored = run(f.pkg, rel);
  rows.push({ rule: f.rule, file: f.file, tests: rel,
    withFault: planted.failed ? "FAILED (as it must)" : "PASSED (BAD)",
    failures: tail(planted.out), restored: restored.failed
      ? "FAILED (BAD)" : "passed" });
  console.log(rows.at(-1).rule, "|", rows.at(-1).withFault, "|",
    rows.at(-1).restored);
}
fs.writeFileSync("lab/w-grant-wire/faults.json",
  JSON.stringify({ at: new Date().toISOString(), rows }, null, 2) + "\n");
