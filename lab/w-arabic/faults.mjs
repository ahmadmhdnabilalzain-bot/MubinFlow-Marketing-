// Planted faults (LEDGER 4lc, 4me): break each rule of the Arabic gate on
// purpose, show the test that fails, restore the file, show the test
// pass again.  Run when no gate run is writing guide sources:
//   node lab/w-arabic/faults.mjs > lab/w-arabic/faults.txt
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..',
  '..');
const G = (f) => `cd packages/arabic-gate && npx vitest run tests/${f}`;
const D = (f) => `cd packages/domain-connect && npx vitest run tests/${f}`;
const GS = 'packages/arabic-gate/src/';
const DS = 'packages/domain-connect/src/';
const FAULTS = [
  ['a guide is served in Arabic with no passing record',
    DS + 'guide.ts', 'if (lang === "ar" && !marketingGuideArabicServed(g, recs))',
    'if (false && !marketingGuideArabicServed(g, recs))',
    D('arabic-gate.test.ts')],
  ['the plain sentences are served in Arabic with no record',
    DS + 'plain.ts', 'const served = lang === "ar" && marketingCommonServed(recs)',
    'const served = lang === "ar" || marketingCommonServed(recs)',
    D('arabic-gate.test.ts')],
  ['the holding line is served though its own record does not pass',
    DS + 'plain.ts', '  return lang === "ar" && marketingCommonServed(recs)\n    ?',
    '  return lang === "ar"\n    ?', D('arabic-gate.test.ts')],
  ['a record is accepted for a text other than the one reviewed',
    GS + 'record.ts', 'if (r.textHash !== hash || marketingArabicTextHash(r.lines) !== hash) {',
    'if (false) {', G('record.test.ts')],
  ['a record is accepted without the second reviewer',
    GS + 'record.ts', '    if (!v) out.push(`no ${role} review`);',
    '    if (!v && role === "editor") out.push(`no ${role} review`);\n    else if (!v) { /* skipped */ }',
    G('record.test.ts')],
  ['both reviews may be of one model',
    GS + 'record.ts', 'if (by.editor && by.second && by.editor.model === by.second.model) {',
    'if (false) {', G('record.test.ts')],
  ['a held record passes',
    GS + 'record.ts', 'if (r.verdict !== "approved") out.push("the record is held");',
    '', G('record.test.ts')],
  ['a finding no reviewer cleared is left open',
    GS + 'record.ts', '    if (open.length > 0) out.push(',
    '    if (false) out.push(', G('record.test.ts')],
  ['the text hash leaves out the English source',
    GS + 'record.ts', 'l.en ?? null]));', 'null]));', G('record.test.ts')],
  ['a failing second review does not block',
    GS + 'approve.ts', 'if (v.verdict === "faults") return { round, faults: v.faults };',
    'if (v.verdict === "faults" && role === "editor") return { round, faults: v.faults };',
    G('approve.test.ts')],
  ['faults are not sent back to the writer',
    GS + 'approve.ts', 'const next = parseRewrite(await d.writer.ask(rewriteTask(lines,\n      r.faults)),',
    'const next = parseRewrite("", lines) ?? parseRewrite(await d.writer.ask(rewriteTask(lines,\n      r.faults)),',
    G('approve.test.ts')],
  ['more than two rewrites are allowed',
    GS + 'approve.ts', 'MARKETING_ARABIC_MAX_REWRITES = 2;',
    'MARKETING_ARABIC_MAX_REWRITES = 5;', G('approve.test.ts')],
  ['a checker that could not run counts as clean',
    GS + 'approve.ts', 'const down = MARKETING_ARABIC_REQUIRED_TOOLS.filter((t) =>',
    'const down = [].filter((t) =>', G('approve.test.ts')],
  ['a seat that is down is passed over',
    GS + 'approve.ts', '  throw new SeatDown(`the ${s.seat} seat did not answer: ${last}`);',
    '  return "VERDICT: pass";', G('approve.test.ts')],
  ['an unreadable answer is taken for a pass',
    GS + 'protocol.ts', '  if (!word && faults.length === 0) return null;',
    '  if (!word && faults.length === 0) return { verdict: "pass", faults, clears: [] };',
    G('protocol.test.ts')],
  ['a writer may change a line no fault named',
    GS + 'protocol.ts', '.filter((r) => !allowed || allowed.has(r.id))',
    '.filter((r) => true || allowed)', G('protocol.test.ts')],
  ['a Latin comma in Arabic text is not found',
    GS + 'rules.ts', '[/(?<!\\d)(,)(?=\\s|$)/gu, "Latin comma in Arabic text", () => "،"],',
    '', G('protocol.test.ts')],
  ['a tool that cannot be reached is taken for clean',
    GS + 'tool-languagetool.ts', 'return { tool: "languagetool", ran: false,',
    'return { tool: "languagetool", ran: true, findings: [],', G('tools.test.ts')],
];
FAULTS.push(
  ['the Arabic second check is named as a Gemini model in runtime.json',
    'org/runtime.json', '"arabic-second": "claude-opus-5-5"',
    '"arabic-second": "gemini-4-neon"', 'node --test tools/arabic-seats.test.mjs'],
  ['Arabic code reaches the Gemini relay',
    GS + 'seats-live.ts', '// The live seats (LEDGER 4me, 4mn).',
    '// The live seats via tools/gemini-review.mjs (LEDGER 4me, 4mn).',
    'node --test tools/arabic-seats.test.mjs'],
  ['the second seat is fixed in code, not read from runtime.json',
    GS + 'seats-live.ts', 'const second = runtime.seats?.["arabic-second"];',
    'const second = runtime.seats?.["arabic-second"] ?? "claude-opus-5-5";',
    'node --test tools/arabic-seats.test.mjs'],
  ['a command call is run past the job cap',
    'tools/lib/usage.mjs', '  checkCap(c, dir, e, r.provider);\n  if (c.order) writeOrderId(dir, c.order);\n  const order = readOrderId(dir);\n  let a;',
    '  if (c.order) writeOrderId(dir, c.order);\n  const order = readOrderId(dir);\n  let a;',
    'node --test tools/usage-command.test.mjs'],
);
const sh = (cmd) => spawnSync('bash', ['-c', cmd], { cwd: root,
  encoding: 'utf8' });
const tail = (r) => (r.stdout + r.stderr).split('\n').filter((l) =>
  /Tests |FAIL/.test(l.trim())).slice(0, 4).join('\n    ');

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
