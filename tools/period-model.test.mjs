// LEDGER 4nr: the owner sells no monthly plans; a plan is a period the
// client chooses (a start and days). This reads the code that sells,
// gates and sizes a plan and fails when a plan, an order or a price row
// is keyed by month again: a name that says month, or a period worked
// out as the first seven characters of a date. The schema side of the
// rule is in packages/contract/tests/marketing-period-model.test.ts.
// A line that is about a calendar month and not about our plan is
// listed below with its reason; a listed line that no longer exists
// fails too, so the list cannot go stale. The scan runs on planted
// faults as well, so a scan that finds nothing is not trusted blind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIRS = ['packages', 'apps/web/src'];
const SRC = /\.(ts|tsx)$/;

/** Names that carried the rule "a plan is a month". */
export const BANNED = [
  'marketingMonthOrderId', 'MonthPayment', 'marketingMonthPayment',
  'monthlyPrice', 'priceMonthly', 'monthlyContent', 'monthlyBoosting',
  'monthlyTotal', 'perMonth', 'MARKETING_MONTH_DAYS', 'gulfMonth',
  'monthPaid', 'postMonth', 'monthSlots', 'marketingMonthPosition',
  'fullForMonth', 'monthOfDue', 'marketingWeekPeriod',
];
const NAME = new RegExp(`\\b(${BANNED.join('|')})\\b`);
/** A period worked out as the month of a date. */
export const SLICE = /\.slice\(\s*0\s*,\s*7\s*\)/;
/** A sign-up order, plan, approval or price keyed by `month`. */
export const KEY = /\bmonth\s*:|\.month\b/;

// Reviewed lines that are about a calendar month, not our plan.
export const CALENDAR = {
  'packages/host-prod/src/job-temp-files.ts':
    'the month a left-over work file was last touched, for the clean-up',
  'packages/road/src/scripts.ts':
    'the sample calendar\'s slot ids and dates move to the month the '
    + 'period starts in (a test package; no plan or price is keyed)',
  'packages/contract/src/marketing-art-content-calendar.ts':
    'the content calendar document names the calendar month it spans',
  'packages/engine/src/marketing/plan-triggers.ts':
    'a calendar slot id names the month it falls in; read against the '
    + 'period it may touch',
  'packages/engine/src/marketing/pacing-watch.ts':
    'channel figures are filed by the calendar month they were read in '
    + '(a reporting key, not a plan or a price)',
  'packages/worker-service/src/ads-report.ts':
    'the ads report is of a calendar month; its channel figures are '
    + 'filed under that month (a reporting key, not a plan)',
  'packages/worker-service/src/result-lessons-job.ts':
    'the lessons a calendar month of results teaches (a reading key, '
    + 'not a plan or a price)',
  'packages/worker-service/src/schedule-campaign.ts':
    'the month of the campaign start names the results the lessons '
    + 'note reads (a reading key, not a plan)',
  'packages/worker-service/src/search-jobs.ts':
    'search channel figures are filed under the calendar month they '
    + 'were read in (a reporting key, not a plan)',
};
// A banned name that is about the client's own figure, not our plan.
export const CLIENT_FIGURE = {
  'packages/contract/src/marketing-art-budget-allocation.ts':
    'the client\'s own goal in conversions a month: a client metric',
};
// Owner rule 4uo (later than 4nr): both social services bill monthly,
// paid in advance. These exact files carry that reviewed month key.
export const MONTHLY_SOCIAL = {
  'packages/signup/src/period.ts':
    '4uo: PeriodChoice month for the monthly social services',
  'packages/signup/src/flow.ts':
    '4uo: passes the month choice through for social billing',
  'apps/web/src/app/start/social/page.tsx':
    '4uo: the social page says a month, paid in advance',
};
// Only the sale side is held to the `month:` key rule.
export const SALE = ['packages/signup/src', 'packages/piece-post/src',
  'packages/worker-service/src/spend-gate.ts',
  'packages/worker-service/src/work.ts',
  'packages/worker-service/src/service.ts',
  'packages/worker-service/src/types.ts',
  'packages/marketing/src/marketing/services',
  'apps/web/src/server', 'apps/web/src/app'];

function walk(dir, out = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!['node_modules', 'tests', 'dist', '.next'].includes(e.name)) {
        walk(rel, out);
      }
    } else if (SRC.test(e.name)) out.push(rel);
  }
  return out;
}

/** The faults in one file's text: [rule, line number, line]. */
export function faults(file, text) {
  const out = [];
  const sale = SALE.some((d) => file.startsWith(d));
  text.split('\n').forEach((line, i) => {
    if (line.trim().startsWith('//') || line.trim().startsWith('*')
      || line.trim().startsWith('/*')) return;
    if (NAME.test(line) && !(file in CLIENT_FIGURE)) {
      out.push(['name', i + 1, line]);
    }
    if (file in CALENDAR) return;
    if (SLICE.test(line) && !/gulf-calendar|publishing/.test(file)) {
      out.push(['slice', i + 1, line]);
    }
    if (sale && !(file in MONTHLY_SOCIAL) && KEY.test(line)
      && !/month:\s*Mon/.test(line)) {
      out.push(['key', i + 1, line]);
    }
  });
  return out;
}

const files = DIRS.flatMap((d) => walk(d))
  .filter((f) => !/gulf-calendar/.test(f));

test('4nr: no plan, order or price row is keyed by a month', () => {
  const found = files.flatMap((f) => faults(f,
    fs.readFileSync(path.join(ROOT, f), 'utf8'))
    .map(([rule, n, l]) => `${f}:${n} [${rule}] ${l.trim()}`));
  assert.deepEqual(found, []);
  assert.ok(files.length > 100, 'the scan reads the code');
});

test('4nr: every reviewed calendar file still exists and still reads '
  + 'a month', () => {
  for (const f of Object.keys(CALENDAR)) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(SLICE.test(text), `${f} no longer needs its listing`);
  }
});

test('4nr: the scan catches a planted fault of each kind', () => {
  const sale = 'packages/signup/src/flow.ts';
  const cases = [
    ['name', sale, 'const id = marketingMonthOrderId(client, m);'],
    ['name', sale, 'const p = marketingMonthPayment(store, c, m);'],
    ['name', 'packages/engine/src/marketing/expectation.ts',
      'const perMonth = at(30);'],
    ['slice', 'packages/marketing/src/marketing/services/x.ts',
      'const period = day.date.slice(0, 7);'],
    ['slice', sale, 'const month = () => d.now().toISOString().slice(0,7);'],
    ['key', 'packages/signup/src/order.ts',
      'const order = { ...draft, id, client, month: month() };'],
    ['key', 'apps/web/src/app/x/page.tsx', 'return <p>{order.month}</p>;'],
  ];
  for (const [rule, file, line] of cases) {
    assert.ok(faults(file, line).some((f) => f[0] === rule),
      `${rule} not caught: ${line}`);
  }
});

test('4nr/4uo: a month key passes only in the listed social files', () => {
  const line = 'return { start, month: true };';
  for (const f of Object.keys(MONTHLY_SOCIAL)) {
    assert.deepEqual(faults(f, line), [], `${f} is listed`);
  }
  for (const f of ['packages/signup/src/order.ts',
    'packages/signup/src/period-other.ts',
    'apps/web/src/app/start/web/page.tsx']) {
    assert.ok(faults(f, line).some((x) => x[0] === 'key'),
      `${f} must still fail`);
  }
});

test('4nr: the scan lets a period through', () => {
  const sale = 'packages/signup/src/flow.ts';
  for (const line of [
    'const id = marketingPeriodOrderId(client, period);',
    'const key = marketingPeriodKey(order.period);',
    '// a month is not a period (4nr)',
  ]) assert.deepEqual(faults(sale, line), []);
});

// The sales and costing packs: how a plan is priced and offered. They
// say period, not month (LEDGER 4nr). A calendar month the operator
// reads (a variance check, a cash forecast) is not an offer and is not
// listed here; two reviewed phrases are allowed below.
export const PACKS = [
  'skills/account-manager/templates/agency-recommendation.md',
  'skills/account-manager/examples/agency-recommendation-rimal.md',
  'skills/managing-director/playbooks/pricing-and-packaging.md',
  'skills/managing-director/frameworks/ai-agency-pricing.md',
  'skills/costing-analyst/frameworks/price-rule.md',
  'skills/costing-analyst/frameworks/discount-ladder.md',
  'skills/costing-analyst/examples/package-twice-a-week.md',
  'skills/costing-analyst/examples/package-four-times-a-week.md',
  'skills/costing-analyst/examples/package-daily.md',
  'skills/costing-analyst/examples/tamar-cost-model.md',
  'skills/costing-analyst/examples/scheduling-four-times-a-week.md',
  'skills/costing-analyst/examples/price-study-gulf-clinic.md',
  'skills/costing-analyst/examples/three-months-gym.md',
  'skills/costing-analyst/playbooks/cost-a-multi-month-package.md',
  'skills/costing-analyst/playbooks/estimate-a-package.md',
  'skills/costing-analyst/playbooks/run-a-price-study.md',
  'skills/costing-analyst/SKILL.md',
];
export const PACK_BAD = new RegExp('\\b(a|per|each|every) month\\b|'
  + '\\bmonthly (plan|package|price|prices|run|programme|retainer|'
  + 'subscription|advances)\\b|\\b[Mm]onths? [0-9]|\\bmonths\\b');
export const PACK_OK = [
  ['weeks not months', 'a task word: a vendor fee on a project of weeks'],
  ['three-months-gym', 'the name of a worked example file, kept as is'],
  ['pieces a month', 'the two content packages are monthly (4uk, 4vf)'],
  ['AED 3,000 a month', 'the agreed ads figure (4hq)'],
];

/** The lines of a pack's text that offer or size a plan by month. */
export function packHits(text) {
  return text.split('\n').flatMap((l, i) => PACK_BAD.test(l)
    && !PACK_OK.some(([k]) => l.includes(k)) ? [`${i + 1}: ${l.trim()}`]
    : []);
}

test('4nr: the sales and costing packs say period, not month', () => {
  const found = PACKS.flatMap((f) => packHits(
    fs.readFileSync(path.join(ROOT, f), 'utf8')).map((h) => `${f}:${h}`));
  assert.deepEqual(found, []);
});

test('4nr: the pack scan catches a planted monthly offer', () => {
  for (const l of ['Social package 1 is AED 5,000 a month.',
    'A monthly package of 9 posts', 'Price: 4,000 per month, no VAT',
    'Month 2: 10 pictures', 'three months at 10%']) {
    assert.equal(packHits(l).length, 1, l);
  }
  for (const l of ['Social package 1 is AED 5,000 for the period.',
    'Read it at the monthly check', 'weeks not months: shared costs']) {
    assert.deepEqual(packHits(l), [], l);
  }
});
