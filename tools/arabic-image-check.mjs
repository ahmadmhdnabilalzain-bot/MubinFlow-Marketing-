#!/usr/bin/env node
// usage: node --import tsx tools/arabic-image-check.mjs
// Run while the image is built: LanguageTool is started, then one right
// and one wrong line go through the real gate's tools tier. All three
// checkers must run, the wrong line must be found and the right one not.
import 'tsx';
import assert from 'node:assert/strict';
import { superviseLanguageTool } from './lib/languagetool-server.mjs';
import { runTools } from './lib/arabic-tools-tier.mjs';

const lines = [{ id: 'right', ar: 'نقدم خدمات التسويق في دبي.' },
  { id: 'wrong', ar: 'نقدم خدمات التسويق الى الشركه في دبي.' }];
const lt = superviseLanguageTool({ dir: process.env.ARABIC_TOOLS_DIR });
try {
  assert.equal(await lt.ready(), true, 'LanguageTool did not answer');
  const r = await runTools(lines);
  console.log(JSON.stringify(r.tools), JSON.stringify(r.findings));
  for (const t of r.tools) {
    assert.equal(t.ran, true, `${t.tool} did not run: ${r.why[t.tool]}`);
  }
  const open = (id) => r.findings.filter((f) => f.line === id
    && !f.clearedBecause);
  assert.ok(open('wrong').length > 0, 'the wrong line was not found');
  assert.deepEqual(open('right'), [], 'the right line was flagged');
  console.log('arabic checkers: right line passes, wrong line found');
} finally { await lt.stop(); }
