// LEDGER build-out unit U11: proofs for 4lc, 4le, 4lq, 4lh, 4lw, 4md.
// Each rule is a pure check over text. The test runs it on the real
// tree (must pass) and on a planted fault (must fail).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const SKIP = new Set(['node_modules', 'dist', 'tests', '.next', 'lab']);
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/** Files under dirs (relative), by extension, tests left out. */
export function files(dirs, exts) {
  const out = [];
  const walk = (d) => {
    const abs = path.join(root, d);
    if (!fs.existsSync(abs)) return;
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const rel = path.join(d, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(rel); continue; }
      if (exts.some((x) => e.name.endsWith(x)) && !/\.test\./.test(e.name)
        && !e.name.endsWith('.d.ts')) out.push(rel);
    }
  };
  dirs.forEach(walk);
  return out;
}

// 4lc: no brief makes a deliverable outside the coded flow.
const MAKES = new RegExp('\\b(write|make|draft|generate)[ \\t]+'
  + '(\\w+[ \\t]+){0,2}(landing page|own site|website|concepts?)\\b', 'i');
// Briefs written before 4lc (16 Dec), whose hand-made work 4lc named.
const LEGACY = new Set(['docs/briefs/site-v3.md',
  'docs/briefs/w-landing-concepts.md']);
const FLOW = new RegExp('\\b(order file|lifecycle|step loop|flow tool|'
  + 'coded flow|visual-flow|order-file)\\b', 'i');
const HAND = /\bhand-?written brief\b|\bskip(s|ping)? the (coded )?flow\b/i;

/** Why a brief breaks 4lc, or null. A brief that asks for a site,
 * concept or hero deliverable must name the coded flow it goes
 * through; none may tell a worker to skip the flow. */
export function briefFlowProblem(text) {
  const rules = /^ROLE: WORKER/m.test(text);
  if (/tell(s)? .*skip the (coded )?flow/i.test(text)) return 'skips';
  if (rules && MAKES.test(text) && !FLOW.test(text) && !HAND.test(text)) {
    return 'makes a deliverable and names no coded flow';
  }
  return null;
}

test('4lc: no brief makes a deliverable outside the coded flow', () => {
  const bad = files(['docs/briefs'], ['.md']).filter((f) =>
    !LEGACY.has(f) && briefFlowProblem(rd(f)) !== null);
  assert.deepEqual(bad, []);
  const planted = 'ROLE: WORKER\nMake our own site from this text.\n';
  assert.equal(briefFlowProblem(planted),
    'makes a deliverable and names no coded flow');
  assert.equal(briefFlowProblem(`${planted}Use the order file.`), null);
  assert.equal(briefFlowProblem('ROLE: WORKER\nTell it to skip the '
    + 'coded flow.'), 'skips');
});

// 4le, 4lq: the code holds gates only. No scripted question list in
// the intake code, and no gate row carries words an agent must say.
const INTAKE = ['packages/marketing/src/marketing/services',
  'packages/runner/src', 'packages/contract/src', 'tools/lib'];
const QUESTION = /["'`][^"'`\n]*\b\w+\s+\w+\s+\w+[^"'`\n]*\?["'`]/;
const LIST = /\b(questions?|questionList|script|askList)\s*[:=]\s*\[/i;

/** Lines that script a question, in intake code. */
export function scriptedLines(text) {
  return text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
    .filter((l) => QUESTION.test(l) || LIST.test(l));
}
const intakeFiles = () => files(INTAKE, ['.ts', '.mjs']).filter((f) =>
  /(^|\/)(intake|adjust-chat|marketing-intake)/.test(f));

test('4lq: the intake code holds no scripted question list', () => {
  const bad = intakeFiles().filter((f) => scriptedLines(rd(f)).length);
  assert.deepEqual(bad, []);
  assert.ok(intakeFiles().length >= 10);
  assert.equal(scriptedLines('const q = "What is your budget?";').length,
    1);
  assert.equal(scriptedLines('const questions = [a, b];').length, 1);
  assert.equal(scriptedLines('// "Why not now?"\nconst a = 1;').length, 0);
});

const SAYS = new RegExp('^(say|ask|asks|script|question|questions|'
  + 'wording|prompt|reply|utterance|line)$', 'i');
/** Keys of a JSON value that name words an agent must say. */
export function sayKeys(v, at = '') {
  if (Array.isArray(v)) return v.flatMap((x, i) => sayKeys(x, `${at}[${i}]`));
  if (v === null || typeof v !== 'object') return [];
  return Object.entries(v).flatMap(([k, x]) => [
    ...(SAYS.test(k) ? [`${at}.${k}`] : []), ...sayKeys(x, `${at}.${k}`)]);
}

test('4le: no lifecycle or gate row scripts what an agent says', () => {
  const rows = [...files(['org/lifecycle'], ['.json']), 'org/order-file.json',
    'org/step-record.json', 'org/intake-fields.json'];
  const bad = rows.flatMap((f) => sayKeys(JSON.parse(rd(f)), f));
  assert.deepEqual(bad, []);
  assert.deepEqual(sayKeys({ steps: [{ id: 'a', say: 'Hello' }] }, 'x'),
    ['x.steps[0].say']);
});

// 4lw: no budget figure is recorded or enforced per website.
const BUDGET = new RegExp('(site|website)[A-Za-z_]{0,12}budget|'
  + 'budget[A-Za-z_]{0,12}(site|website)|per-?website[ -]?(budget|cap)',
'i');

/** Lines of source or data that name a per-website budget. */
export function budgetLines(text) {
  return text.split('\n').filter((l) => BUDGET.test(l));
}

test('4lw: no per-website budget field exists in code or data', () => {
  const src = files(['packages', 'apps', 'tools', 'org'],
    ['.ts', '.tsx', '.mjs', '.json']).filter((f) =>
    !/ledger-(map|debt)/.test(f));
  const bad = src.filter((f) => budgetLines(rd(f)).length);
  assert.deepEqual(bad, []);
  assert.equal(budgetLines('  websiteBudgetUsd: z.number(),').length, 1);
  assert.equal(budgetLines('{"budget_per_site": 100}').length, 1);
  assert.equal(budgetLines('client budget in AED').length, 0);
});

// 4md: every paid call is metered. Only the gateway sends one: a
// `fetch(` in tools code, and every spawn of the claude command, sit
// in a file that goes through tools/lib/usage.mjs.
export function ungated(name, text) {
  const out = [];
  const sends = /\bfetch\(/.test(text) || /spawn\(\s*["']claude["']/.test(
    text) || /globalThis\.fetch\b/.test(text) || /=\s*fetch\b/.test(text);
  const gated = /gated(Fetch|Command|Http)/.test(text) || name.endsWith(
    'lib/usage.mjs');
  if (sends && !gated) out.push(name);
  return out;
}

// These speak to our own rented machine, or read a public address: the
// rent itself goes through the gateway (tools/lib/visit/rent.mjs).
const UNPAID = ['agent/cdp', 'agent/copier', 'agent/end', 'agent/push',
  'client', 'kept', 'robots'].map((f) => `tools/lib/visit/${f}.mjs`);

// wraps fetch only to refuse paid hosts in a proof; it sends nothing
const WRAPS = ['tools/lib/sector-bar-ab-testkit.mjs'];

// reads our own public release file (the kept search index), no vendor
const PUBLIC = ['tools/lib/search-index-keep.mjs'];

// a scenario that puts a stand-in behind fetch before anything runs
const STOOD_IN = ['tools/prompt-door-make-scenario.mjs'];

// test runs of a paid road in their own process, a fake fal behind fetch
const FAKE_FAL = ['fixtures/preview-kill-door', 'lib/paid-kill-run',
  'lib/paid-reader-run', 'lib/paid-piece-run', 'lib/refused-order-testkit',
  'lib/save-first-run', 'lib/lost-still-kit'].map((f) => `tools/${f}.mjs`);

// its one fetch is text of the site it builds: a browser reads a local file
const PAGE_TEXT = ['tools/lib/page-seen-testkit.mjs'];

test('4md: no tool sends a paid call except through the gateway', () => {
  // claude-spawn.mjs only starts the process; its callers are checked
  const bad = files(['tools'], ['.mjs'])
    .filter((f) => f !== 'tools/lib/claude-spawn.mjs'
      && !UNPAID.includes(f) && !WRAPS.includes(f)
      && !PUBLIC.includes(f) && !STOOD_IN.includes(f)
      && !FAKE_FAL.includes(f) && !PAGE_TEXT.includes(f))
    .flatMap((f) => ungated(f, rd(f)));
  assert.deepEqual(bad, []);
  // only our machine's or a site's own address, never a paid host
  for (const f of UNPAID.filter((x) => !x.endsWith('/end.mjs'))) {
    assert.doesNotMatch(rd(f), /runpod\.io|fal\.run|anthropic|google/i, f);
  }
  for (const f of PUBLIC) {
    assert.match(rd(f), /github\.com\/[^']*'[^]*releases\/download/, f);
    assert.doesNotMatch(rd(f), /runpod|fal\.|anthropic|googleapis/i, f);
    assert.doesNotMatch(rd(f), /method\s*:/, f);
  }
  for (const f of STOOD_IN) {
    // the real fetch is never kept, so no call can reach a vendor
    assert.match(rd(f), /^globalThis\.fetch = async/m, f);
    assert.doesNotMatch(rd(f), /=\s*globalThis\.fetch\b|=\s*fetch\b/, f);
  }
  for (const f of FAKE_FAL) {
    assert.match(rd(f), /^\s*globalThis\.fetch = async/m, f);
    assert.match(rd(f), /(fake|reader)Fal\(/, f);
    assert.doesNotMatch(rd(f), /=\s*globalThis\.fetch\b|=\s*fetch\b/, f);
  }
  for (const f of PAGE_TEXT) {
    assert.deepEqual(rd(f).match(/\bfetch\([^)]*\)/g),
      ['fetch("data.json")'], f);
  }
  assert.deepEqual(ungated('tools/x.mjs', 'await fetch(url)'),
    ['tools/x.mjs']);
  assert.deepEqual(ungated('tools/y.mjs', 'spawn("claude", a)'),
    ['tools/y.mjs']);
  assert.deepEqual(ungated('tools/z.mjs',
    'import { gatedCommand } from "./usage.mjs"; spawn("claude", a)'), []);
  assert.ok(files(['tools'], ['.mjs']).some((f) =>
    f === 'tools/claude-seat.mjs'));
});

test('am-26: an alias of the global fetch counts as a send', () => {
  assert.deepEqual(ungated('tools/a.mjs',
    'const get = globalThis.fetch; get(u)'), ['tools/a.mjs']);
  assert.deepEqual(ungated('tools/a.mjs', 'const f = fetch; f(u)'),
    ['tools/a.mjs']);
  assert.deepEqual(ungated('tools/a.mjs',
    'import { gatedFetch } from "./usage.mjs"; const f = fetch;'), []);
});

// 4li, 4qp: generation of our own site's five pictures waits for the
// creative director's sign-off (no person of ours gives a go; the 3 USD
// cap is proved in usage.test.mjs).
test('4li: no picture call on our own site before the director signs',
  async () => {
    const { conceptReviewProblems } = await import('./lib/step-loop.mjs');
    const { refusals } = await import('./visual-flow.mjs');
    const order = { job: 'agency-only', signed: [], records: [] };
    const pictures = { artifact: 'website-concept-pictures',
      role: 'generation-specialist', kind: 'make', orderFileVersion: 1 };
    assert.ok(refusals(order, pictures, undefined, [],
      'generation-specialist').some((p) =>
      /no picture call before the creative director/.test(p)));
    assert.deepEqual(conceptReviewProblems({ conceptReview:
      { job: 'agency-only' } }, 'agency-only'), []);
  });

// 4mf: one legal name on every bill, set in one place.
const SELLER_NAME = /"quotesdone technologies"/;
const NAMES = /quotesdone\s+technologies/gi;

/** Problems with the Stripe source: one seller constant, used by the
 * invoice fields, no other company name written into the bill. */
export function sellerProblems(text) {
  const out = [];
  if (!SELLER_NAME.test(text)) out.push('SELLER.name is not set');
  if (!/\[custom_fields\]\[0\]\[value\]`, SELLER\.name\)/.test(text)) {
    out.push('the invoice seller field does not use SELLER.name');
  }
  if (!/\[footer\]`,\s*`\$\{SELLER\.name\}/.test(text)) {
    out.push('the invoice footer does not use SELLER.name');
  }
  if (!/invoiceFields\(f, i\.period\)/.test(text)) {
    out.push('the checkout session does not add the invoice fields');
  }
  if ((text.match(NAMES) ?? []).length !== 1) {
    out.push('the legal name is written more than once in the source');
  }
  return out;
}

test('4mf: invoices and checkout carry the one legal name', () => {
  const src = rd('packages/pay-stripe/src/index.ts');
  assert.deepEqual(sellerProblems(src), []);
  assert.match(sellerProblems(src.replace('"quotesdone technologies"',
    '"other trading co"')).join(), /SELLER.name is not set/);
  assert.match(sellerProblems(src.replace('invoiceFields(f, i.period);',
    '')).join(), /does not add the invoice fields/);
  assert.match(sellerProblems(`${src}\n// quotesdone technologies`)
    .join(), /more than once/);
  const other = files(['packages', 'apps'], ['.ts', '.tsx']).filter((f) =>
    /checkout\/sessions|v1\/invoices/.test(rd(f)));
  // paid-sessions.ts reads what was paid and closes an unpaid page: its
  // one post is to that page's own expire address, never a bill
  assert.deepEqual(other, ['packages/pay-stripe/src/index.ts',
    'packages/pay-stripe/src/paid-sessions.ts']);
  const reader = rd('packages/pay-stripe/src/paid-sessions.ts');
  assert.match(reader, /method: "GET"/);
  assert.doesNotMatch(reader, /invoices/);
  assert.deepEqual(reader.match(/"POST",[^,]*/g),
    ['"POST", url: `${url}/expire`']);
});

// 4lh: Zernio and Meta spend waits for phase 4. In this repository the
// tools, the usage gateway's price table and the lifecycle must hold
// no route that spends on either; the product packages that will
// (connect-meta, conversions) are not reached from a tool.
const SPEND = new RegExp('graph\\.facebook\\.com|zernio\\.com|api\\.zernio|'
  + '\\/act_\\d|adcreatives', 'i');

/** Names of files that reach a Zernio or Meta spend route. */
export function spendRoutes(named) {
  return Object.entries(named).filter(([, t]) => SPEND.test(t))
    .map(([f]) => f);
}

test('4lh: no tool, price row or lifecycle reaches Zernio or Meta spend',
  () => {
    const named = Object.fromEntries([...files(['tools', 'org'],
      ['.mjs', '.json'])].filter((f) => !/ledger-(map|debt)/.test(f))
      .map((f) => [f, rd(f)]));
    assert.deepEqual(spendRoutes(named), []);
    assert.deepEqual(spendRoutes({ 'tools/a.mjs':
      'fetch("https://graph.facebook.com/v20/act_1/campaigns")' }),
    ['tools/a.mjs']);
    const prices = Object.keys(JSON.parse(rd('tools/lib/usage-prices.json'))
      .rows);
    // a picture model Meta makes, bought from fal, is not ad spend
    const adRow = (k) => !k.startsWith('fal/')
      && /zernio|meta|facebook/i.test(k);
    assert.deepEqual(prices.filter(adRow), []);
    assert.ok(adRow('meta/ads:spend') && adRow('zernio/post:unit'));
  });

// 4ma (cache half): the system prompt of a run is the role card plus
// the client's shared material and nothing that changes between runs
// of a step; what varies goes in the first message.
export function prefixProblems(promptSrc, runnerSrc) {
  const out = [];
  const body = /export function buildSystemPrompt[\s\S]*?\n}\n/.exec(
    promptSrc)?.[0] ?? '';
  if (body === '') out.push('buildSystemPrompt is not found');
  if (/Date|Math\.random|randomUUID|Date\.now|\btask\b/.test(body)) {
    out.push('buildSystemPrompt holds something that varies');
  }
  if (!/const system = buildSystemPrompt\(agent\) \+ sharedBlock\(/.test(
    runnerSrc)) out.push('the system prompt is not role card + shared');
  return out;
}

test('4ma: the system prompt is byte-stable and holds the shared '
  + 'material', () => {
  const p = rd('packages/runner/src/prompt.ts');
  const r = rd('packages/runner/src/runner.ts');
  assert.deepEqual(prefixProblems(p, r), []);
  assert.match(prefixProblems(p.replace('export function buildSystemPrompt',
    'export function buildSystemPrompt(){ return Date.now(); }\n'
    + 'export function z'), r).join(), /varies/);
  assert.match(prefixProblems(p, r.replace('sharedBlock(cfg', 'x(cfg'))
    .join(), /not role card/);
});

// 4mm: no price is set or changed until each service's real cost is
// measured. The prices of the owner's table (4hj, 4ho, 4hp) are held
// by a fingerprint taken on 2026-12-17; a change needs a measured
// cost record (org/measured-costs.json) and a new fingerprint.
// 2026-12-20: scheduling (AED 800) and paid-ads (AED 3,000) left the table
// by 4ul, 4un and 4uo (scheduling is inside the content packages, the ads
// service is quoted); no remaining price changed.
// 2026-12-24: hosting left the table (we never sell or host, org/settled);
// no remaining price changed.
// 2026-12-24: the owner put every price at 0, not set yet, until the
// builds give real costs (5ca). The print holds that 0 until he names
// prices. New print below.
const PRICE_PRINT = '10b9236f8733b91f';

/** The fingerprint of the prices (id, price, period) and the talent
 * multiplier. */
export async function priceFingerprint(prices) {
  const { createHash } = await import('node:crypto');
  // LEDGER 4nr: the period "month" became "package" in name only; the
  // figures and ids are what is locked, so the old name is kept here.
  const rows = prices.items.map((i) => [i.id, i.price,
    i.per === 'package' ? 'month' : i.per])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return createHash('sha256').update(JSON.stringify(rows)).digest('hex')
    .slice(0, 16);
}

test('4mm: no price changes until measured costs are recorded',
  async () => {
    const prices = JSON.parse(rd('org/prices.json'));
    const got = await priceFingerprint(prices);
    const measured = fs.existsSync(path.join(root,
      'org/measured-costs.json'));
    assert.ok(got === PRICE_PRINT || measured,
      'a price changed with no org/measured-costs.json');
    const planted = structuredClone(prices);
    planted.items[0].price += 1;
    assert.notEqual(await priceFingerprint(planted), PRICE_PRINT);
    assert.equal(await priceFingerprint(prices), PRICE_PRINT);
  });
