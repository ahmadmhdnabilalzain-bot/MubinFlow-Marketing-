#!/usr/bin/env node
// Checks a test build record: traffic per cell, bandit use, flicker,
// sample ratio, exposure, caching, consent. usage: check-test-build.mjs
// build.json [--json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const f = (severity, check, reason, fix) => ({ severity, check, reason, fix });

// two-sided sample per arm, alpha 0.05, power 0.8, relative lift
export function sizePerArm(rate, relLift) {
  const d = rate * relLift;
  const pbar = rate + d / 2;
  return Math.ceil(2 * (1.96 + 0.8416) ** 2 * pbar * (1 - pbar) / d ** 2);
}

function gammaQ(a, x) { // upper regularised gamma by series / fraction
  if (x <= 0) return 1;
  let sum = 1 / a, term = sum;
  for (let n = 1; n < 500; n++) { term *= x / (a + n); sum += term; }
  const lg = a * Math.log(x) - x - lgamma(a);
  return Math.max(0, 1 - sum * Math.exp(lg));
}
function lgamma(z) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = z, x = z, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const k of c) ser += k / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}

export function srmP(observed, split) {
  const total = observed.reduce((a, b) => a + b, 0);
  const chi = observed.reduce((s, o, i) => {
    const e = total * split[i];
    return s + (o - e) ** 2 / e;
  }, 0);
  return gammaQ((observed.length - 1) / 2, chi / 2);
}

function traffic(b, out) {
  if (b.cells > 1 && b.requiredPerCell) {
    const need = b.cells * b.requiredPerCell;
    if (b.visitsAvailable < need) {
      out.push(f('error', 'traffic', `${b.cells} cells need ${need} visits, `
        + `${b.visitsAvailable} available`, 'cut cells or run A/B'));
    }
  }
  if (b.cells > 4) out.push(f('warn', 'cells', 'more than 4 cells',
    'use sequential A/B tests'));
}

function bandit(b, out) {
  const m = b.bandit;
  if (!m || !m.used) return;
  if (m.arms <= 3) out.push(f('warn', 'bandit', 'three or fewer arms',
    'a planned A/B test reads faster'));
  if (m.longLived) out.push(f('warn', 'bandit', 'winner will live long',
    'use A/B: learning beats regret'));
}

function delivery(b, out) {
  const a = b.antiFlicker;
  if (a && a.hidesBody && !(a.timeoutMs > 0)) {
    out.push(f('error', 'flicker', 'body hidden with no timeout',
      'add a 500 to 1000 ms timeout'));
  } else if (a && a.hidesBody && a.timeoutMs > 1000) {
    out.push(f('warn', 'flicker', `timeout ${a.timeoutMs} ms`, 'cut to 1000'));
  }
  if (b.route !== 'client' && b.cdn && !b.cacheKeyHasArm) {
    out.push(f('error', 'cache', 'cached page ignores the arm',
      'put the assignment in the cache key'));
  }
}

function data(b, out) {
  if (!b.consentRule) out.push(f('error', 'consent', 'no consent rule',
    'write whether non-consenters see control'));
  if (b.splitChangedMidTest) out.push(f('error', 'split',
    'split changed while running', 'change exposure, not the split'));
  if (b.exposureAt === 'evaluation') out.push(f('warn', 'exposure',
    'exposure logged before the visitor sees it', 'log at first view'));
  if (b.observed && b.plannedSplit) {
    const p = srmP(b.observed, b.plannedSplit);
    if (p < 0.001) {
      out.push(f('error', 'srm', `sample ratio p=${p.toExponential(1)}`,
        'stop; find the cause before reading'));
    }
  }
}

export function checkBuild(b) {
  const out = [];
  traffic(b, out); bandit(b, out); delivery(b, out); data(b, out);
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: check-test-build.mjs build.json');
    process.exit(2);
  }
  const flags = checkBuild(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(flags, null, 2));
  } else {
    for (const x of flags) {
      console.log(`${x.severity} ${x.check}: ${x.reason} -> ${x.fix}`);
    }
  }
  process.exitCode = flags.some((x) => x.severity === 'error') ? 1 : 0;
}
