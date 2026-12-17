// Planted faults (LEDGER 4lc, 4mb): break each rule of the domain
// grant on purpose, show the test that fails, restore the file, show
// the test pass again. The first three are the brief's own.
// Run: node lab/w-domain-connect/faults.mjs > lab/w-domain-connect/faults.txt
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  '..');
const E = (f) => `cd packages/engine && npx vitest run tests/marketing/${f}`;
const T = (f) => `node --test tools/${f}`;
const P = 'packages/domain-connect/src/';
const V = (f) => `cd packages/domain-connect && npx vitest run tests/${f}`;
const FAULTS = [
  ['the link is built without a state', P + 'link.ts',
    '  q.set("state", state);\n', '', V('link.test.ts')],
  ['a grant is still used after it expired', P + 'grant.ts',
    'now.getTime() >= Date.parse(g.expiresAt)', 'false', V('grant.test.ts')],
  ['a change outside the grant\'s scope is accepted', P + 'grant.ts',
    'if (!g.scope.includes(NEED[c.kind])) {', 'if (false) {',
    V('grant.test.ts')],
  ['a name outside the client\'s domain is accepted', P + 'grant.ts',
    'if (!inside(c.name, g.domain)) {', 'if (false) {', V('grant.test.ts')],
  ['mail records may be changed', P + 'grant.ts',
    'if (isMail({ type, name: c.name, content: c.value ?? "", ttl: 0 })) {',
    'if (false) {', V('grant.test.ts')],
  ['a revoked grant still works', P + 'grant.ts',
    'now.getTime() >= Date.parse(g.revokedAt)', 'false',
    V('grant.test.ts')],
  ['a return with another state is accepted', P + 'link.ts',
    'if (!same(state, pending.state)) {', 'if (false) {', V('link.test.ts')],
  ['a late return is accepted', P + 'link.ts',
    'now.getTime() > Date.parse(pending.expiresAt)', 'false',
    V('link.test.ts')],
  ['a return can be used twice', P + 'link.ts',
    'if (pending.usedAt) return', 'if (false) return', V('link.test.ts')],
  ['a return to another address is accepted', P + 'link.ts',
    'if (u.origin !== base.origin || u.pathname !== base.pathname) {',
    'if (false) {', V('link.test.ts')],
  ['a return address outside the template domain is accepted',
    P + 'link.ts', 'if (!within(ctx.redirectUri, template.redirectDomain)) {',
    'if (false) {', V('link.test.ts')],
  ['the check passes with wrong DNS', P + 'check.ts',
    'passed: https && problems.length === 0, problems };',
    'passed: https, problems };', V('check.test.ts')],
  ['the grant is revoked although the check failed', P + 'check.ts',
    'check.passed && open ? marketingRevoke', 'open ? marketingRevoke',
    V('check.test.ts')],
  ['a failed DNS lookup reads as "no such name"', P + 'doh.ts',
    'if (r.status !== 200) throw new Error(`DNS lookup status ${r.status}`);',
    '', V('discover.test.ts')],
  ['the template gains a mail record',
    'packages/domain-connect/templates/mubinflow.ae.site-host.json',
    '{ "type": "CNAME", "host": "www",',
    '{ "type": "MX", "host": "@", "pointsTo": "%cname%", "ttl": 3600 },\n'
      + '    { "type": "CNAME", "host": "www",', V('template.test.ts')],
  ['a record gets no step in the guide', P + 'guide-render.ts',
    'if (s.each) rs.forEach((r) => add(s, r)); else add(s);',
    'if (s.each) add(s, rs[0]); else add(s);', V('guide.test.ts')],
  ['a provider with no guide gets a generic one', P + 'guide.ts',
    'if (!g) return { ok: false, refusal: `guide needed for ${provider}` };',
    'if (!g) return marketingSetupGuide("godaddy", domain, records, lang, o);',
    V('guide.test.ts')],
  ['an unchecked guide is served', P + 'guide.ts',
    'if (!g.checked) return', 'if (false) return', V('guide.test.ts')],
  ['a step has no picture slot', P + 'guide-render.ts',
    'data-screen=', 'data-x=', V('guide.test.ts')],
  ['the Arabic guide shows English text', P + 'guide-render.ts',
    'text: fill(s.text[lang], g, lang, d, r),',
    'text: fill(s.text.en, g, lang, d, r),', V('guide.test.ts')],
  ['the wrong provider\'s guide is chosen by name servers', P + 'guide.ts',
    'g.nameServers.some((s) => n === s || n.endsWith(`.${s}`)));',
    'true);', V('guide.test.ts')],
  ['a link is built without a signature', P + 'link.ts',
    'if (!ctx.signing) throw new Error("the template needs a signed link");',
    'if (!ctx.signing) ctx.signing = { privatePem: "" };',
    V('link.test.ts')],
  ['the check says "all right" when the record is wrong', P + 'plain.ts',
    'if (c.passed) return', 'if (c.passed || c.found.length) return',
    V('plain.test.ts')],
  ['a draft guide is marked checked', P + 'guide-draft.ts',
    'return { id, checked: false,', 'return { id, checked: true,',
    V('sign-draft.test.ts')],
  ['a grant may have an end and be open-ended',
    'packages/contract/src/marketing-host-grant.ts',
    'if (g.openEnded === (g.expiresAt !== undefined)) {', 'if (false) {',
    'cd packages/contract && npx vitest run tests/marketing-host-grant.test.ts'],
];
const sh = (cmd) => spawnSync('bash', ['-c', cmd], { cwd: root,
  encoding: 'utf8' });
const tail = (r) => (r.stdout + r.stderr).split('\n').filter((l) =>
  /^(# (pass|fail))|Tests |FAIL|^not ok/.test(l.trim()))
  .slice(0, 4).join('\n    ');

for (const [name, file, from, to, cmd] of FAULTS) {
  const abs = path.join(root, file);
  const before = fs.readFileSync(abs, 'utf8');
  const after = before.replace(from, to);
  if (after === before) { console.log(`!! no change for: ${name}`); continue; }
  fs.writeFileSync(abs, after);
  const bad = sh(cmd);
  fs.writeFileSync(abs, before);
  const good = sh(cmd);
  console.log(`## fault: ${name}\n  file: ${file}\n  broken: `
    + `${bad.status === 0 ? 'TESTS STILL PASS (bad)' : 'tests fail'}\n    `
    + `${tail(bad)}\n  restored: ${good.status === 0 ? 'tests pass'
      : 'STILL FAILING (bad)'}\n    ${tail(good)}\n`);
}
