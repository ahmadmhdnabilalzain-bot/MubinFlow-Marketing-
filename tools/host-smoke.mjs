#!/usr/bin/env node
// usage: node --import tsx tools/host-smoke.mjs [--keep]
// Starts the production host as production does (deploy/start.sh) over a
// local PostgreSQL, with a stand-in model command and no key, and proves
// with nobody present that: health answers; a paid order takes a step;
// a killed LanguageTool is restarted while an order waits; two hosts run
// no job twice; SIGTERM lets a running step end and a restart takes the
// work up. Its output is filed in docs/verification/host-smoke.txt.
// It needs PostgreSQL, Java and the Arabic tools; about 25 minutes (15
// of them one retry wait).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as w from './lib/host-smoke-world.mjs';
import { phases } from './lib/host-smoke-phases.mjs';

const OUT = path.join(w.REPO, 'docs/verification/host-smoke.txt');
const lines = [];
const failed = [];
const say = (s) => { lines.push(s); console.log(s); };
const check = (ok, what) => {
  say(`${ok ? 'PASS' : 'FAIL'} ${what}`);
  if (!ok) failed.push(what);
  return ok;
};

async function main() {
  const base = w.tempBase();
  const ltPort = await w.freePort();
  say(`HOST SMOKE, ${new Date().toISOString().slice(0, 10)}: the host `
    + 'as start.sh starts it, no key, no paid call.');
  say('Stand-ins: the model command (recorded replies) and the orders '
    + '(made up). Real: PostgreSQL, LanguageTool, CAMeL, hunspell.');
  const db = await w.startPostgres(base);
  const env = w.hostEnv(base, db.url, ltPort);
  const hosts = [];
  try {
    await phases({ base, env, db, ltPort, hosts, say, check });
  } finally {
    for (const h of hosts) {
      try { process.kill(-h.child.pid, 'SIGKILL'); } catch { /* gone */ }
    }
    db.stop();
    if (failed.length) {
      for (const h of hosts) say(`--- ${h.name}, last lines\n${h.text()
        .split('\n').slice(-30).join('\n')}`);
    }
    if (!process.argv.includes('--keep')) {
      fs.rmSync(base, { recursive: true, force: true });
    } else say(`kept: ${base}`);
  }
}

await main().catch((e) => check(false, `the run stopped: ${e.stack}`));
say(failed.length ? `RESULT: ${failed.length} check(s) FAILED`
  : 'RESULT: all checks passed');
fs.writeFileSync(OUT, `${lines.map((l) => l.replaceAll(w.REPO, '.'))
  .join('\n')}\n`);
process.exit(failed.length ? 1 : 0);
