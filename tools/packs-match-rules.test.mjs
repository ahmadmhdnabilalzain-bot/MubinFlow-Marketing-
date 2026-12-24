// LEDGER 4qp, 4qr, 4qs, 4qt, 4qx, 4qy: packs and agent files say what
// the owner decided. A scan of skills/ and agents/ for phrases that
// contradict a rule; a hit fails unless the line is a denial ("no
// change orders") or the file is on an allow list with its reason.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RULES as HOSTING } from './no-hosting-scan.mjs';
import { socialOneRound } from './lib/social-round.mjs';
import { ownerTermsBlock } from './lib/build-role.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const DIRS = ['skills', 'agents'];
const SKIP = new Set(['node_modules', 'sources.md']);
/** A paragraph that denies, refuses or reports history is not an offer. */
const DENIAL = new RegExp('\\b(?:no|never|not|nothing|refus\\w*|without|'
  + 'withdrawn|parked|history|was|were|once|old|earlier|replaced|'
  + 'cancell?ed|none|nobody|neither)\\b', 'i');
/** Packs owned by another unit of work: reported, not failed. */
export const OTHER_UNIT = [];
/** File or folder prefix -> reason a hit is kept (quoted history). */
export const ALLOW = {
  ['skills/marketing-strategist/examples/'
    + 'creator-programme-rimal-roastery.md']:
    'a creator\'s payment terms, a supplier cost, not our fee',
  'skills/community-manager/':
    'holding lines said in the client brand\'s voice by the client\'s own'
    + ' staff, never ours',
  'skills/social-media-manager/playbooks/crisis.md':
    'a holding line in the client brand\'s voice',
  'skills/social-media-manager/playbooks/inbox-and-dms.md':
    'a holding line in the client brand\'s voice',
  'skills/account-manager/playbooks/offboarding.md':
    'deleting live data stays the owner\'s decision (CLAUDE.md)',
  'skills/operations-manager/frameworks/flow-metrics.md':
    'release queue age: the client\'s own user releases',
  'skills/web-developer/frameworks/gulf-commerce.md':
    'the client\'s own shop marks its orders paid, not us',
  ['skills/film-producer/library/money-development/'
    + 'talent-and-buyout-terms.md']:
    'a talent\'s deposit terms, a supplier cost, not our fee',
  'skills/social-media-manager/library/j2/creator-deal-hayat-clinic.md':
    'a creator\'s deposit terms, a supplier cost, not our fee',
  'skills/costing-analyst/frameworks/service-costs-2.md':
    'hosting costs kept as history under a "withdrawn" heading (4qt)',
  'skills/operations-manager/examples/change-price-sharjah.md':
    'parked cost-method example, marked parked (4qq, 4qy)',
};

export const RULESETS = {
  '4qp': [
    ['person-will', new RegExp('\\b(?:a (?:person|human|member of our team)'
      + ' will (?:reply|contact|call|write|answer|be in touch|update|'
      + 'confirm|approve)|our team will|an? operator (?:will|confirms|'
      + 'approves|reviews))\\b', 'i')],
    ['wait-for-person', new RegExp('\\bwaits? (?:for|on) (?:a|an|the) '
      + '(?:person|human|operator|owner|managing director)'
      + "(?! ?['\u2019]?s? ?(?:release|written))\\b", 'i')],
  ],
  '4qr': [
    ['free-revision', /\b(?:one|1|a|the) free revisions?\b/i],
    ['single-round', new RegExp('\\b(?:one|a single|1) (?:revision|round '
      + 'of (?:revisions?|changes|feedback))\\b', 'i')],
    ['change-order', /\bchange orders?\b/i],
  ],
  '4qs': [
    ['half-deposit', new RegExp('\\b(?:50 ?%|50 per ?cent|half)'
      + '(?: of the fee)? (?:deposit|up ?front|on (?:signature|signing))'
      + '\\b', 'i')],
    ['deposit-plus-balance', /\bdeposit (?:\+|and|plus) balance\b/i],
    ['deposit-on-signing', /\bdeposit on (?:signature|signing)\b/i],
  ],
  '4qt': HOSTING.filter(([k]) => k !== 'arabic'),
  '4rq': [
    ['third-set', new RegExp('\\b(?:a )?(?:third|another three|further|'
      + 'extra) (?:set|sets) of (?:concepts|five)\\b|\\bone more set\\b'
      + '(?! of five is the last)', 'i')],
    ['paid-round', new RegExp('\\b(?:pays? for|buys?|pay for|paid) '
      + '(?:one |a )?(?:further|extra|third|more) rounds?\\b', 'i')],
  ],
  '4qx': [
    ['mark-paid', new RegExp('\\bmark(?:s|ed|ing)? (?:it |the order |'
      + 'an order |as )?paid\\b', 'i')],
    ['set-price', new RegExp('\\b(?:set|adjust|override) the price '
      + '(?:by hand|manually)\\b', 'i')],
  ],
};

function walk(dir, out) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(rel, out); }
    else if (/\.(md|json)$/.test(e.name) && !SKIP.has(e.name)) out.push(rel);
  }
  return out;
}
const rel = (f) => f.split(path.sep).join('/');
/** Rules skipped under a prefix: names that come from org data. */
export const ALLOW_RULES = {};
const ruleOk = (f, r) => Object.entries(ALLOW_RULES).some(
  ([k, v]) => rel(f).startsWith(k) && v.rules.includes(r));
const allowed = (f) => Object.keys(ALLOW).some((k) => rel(f).startsWith(k));
const other = (f) => OTHER_UNIT.some((k) => rel(f).startsWith(k));

/** Paragraphs of a text with their first line: a phrase may wrap. */
export function paragraphs(text) {
  const out = []; let cur = null;
  text.split('\n').forEach((l, i) => {
    if (l.trim() === '') { cur = null; return; }
    if (!cur) { cur = { line: i + 1, text: '' }; out.push(cur); }
    cur.text += `${l.trim()} `;
  });
  return out;
}

/** The contradictions of one text under one rule set. */
export function hits(file, text, rules) {
  const found = [];
  for (const p of paragraphs(text)) {
    for (const [rule, re] of rules) {
      const m = p.text.match(re);
      if (!m) continue;
      const near = p.text.slice(Math.max(0, m.index - 60),
        m.index + m[0].length + 60);
      if (DENIAL.test(near) && !/free revision/i.test(m[0])) continue;
      if (rule === 'single-round' && !/revision$/i.test(m[0])
        && socialOneRound(p.text, m.index, m[0])) continue;
      found.push({ file, line: p.line, rule, text: m[0] });
    }
  }
  return found;
}

function scan(rules) {
  const bad = [], pending = [];
  for (const f of DIRS.flatMap((d) => walk(d, []))) {
    if (allowed(f)) continue;
    const h = hits(rel(f), fs.readFileSync(path.join(root, f), 'utf8'),
      rules).filter((x) => !ruleOk(f, x.rule));
    (other(f) ? pending : bad).push(...h);
  }
  return { bad, pending };
}
const show = (h) => h.map((x) => `${x.file}:${x.line} ${x.rule}: `
  + `"${x.text}"`);

for (const [id, label] of [
  ['4qp', 'no pack or agent says a person of ours waits or confirms'],
  ['4qr', 'no pack or agent offers a free or single revision, or a '
    + 'change order'],
  ['4qs', 'no pack or agent asks a deposit or part payment'],
  ['4qt', 'no pack or agent offers hosting by us'],
  ['4rq', 'no pack or agent offers a third set or a paid further round'],
  ['4qx', 'no pack or agent has anyone mark paid or set a price by '
    + 'hand'],
]) {
  test(`${id}: ${label}`, () => {
    const { bad, pending } = scan(RULESETS[id]);
    if (pending.length) {
      console.log(`${id}: ${pending.length} hit(s) in packs of another `
        + 'unit, not failed');
    }
    assert.deepEqual(show(bad), []);
  });
}

test('4qp 4qr 4qt 4qx: planted violations are caught (the scan can fail)',
  () => {
    const plant = {
      '4qp': 'Our team will confirm the plan before it goes.',
      '4qr': 'The price includes one free revision.\n\nA change order '
        + 'follows.',
      '4qs': 'The client pays a 50% deposit on signing.',
      '4qt': 'We host the site on our own hosting.',
      '4rq': 'A third set of concepts follows the second set.',
      '4qx': 'The account manager can mark the order paid.',
    };
    for (const [id, text] of Object.entries(plant)) {
      assert.ok(hits('skills/x/y.md', text, RULESETS[id]).length,
        `${id} plant not caught`);
    }
    assert.equal(hits('x', 'The two\nrevision rounds are the limit.',
      RULESETS['4qr']).length, 0);
    assert.equal(hits('x', 'A third round: a one\nfree revision is gone.',
      RULESETS['4qr']).length, 1);
    const count = (t) => hits('x', t, RULESETS['4qr']).length;
    assert.equal(count('Each social post has one round of changes.'), 0);
    assert.equal(count('A website has one round of changes.'), 1);
    assert.equal(count('One round of changes on the logo post.'), 1);
  });

test('4qp: the allow list holds only files that exist, each with a reason',
  () => {
    for (const [f, why] of Object.entries(ALLOW)) {
      assert.ok(fs.existsSync(path.join(root, f)), `${f} is gone`);
      assert.ok(why.length > 10);
    }
  });

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8')
  .replace(/\s+/g, ' ');
export const TEACH = {
  'skills/account-manager/frameworks/inside-an-order.md': [
    /new pages and extra languages\*{0,2} are accepted inside the order/i,
    /link to that service's own chat/i, /locked/i, /5 minutes/,
    /No third set/i, /senior salesperson/i, /never use a round/i,
    /languages are the ones the client chose for the order \(5bf\)/i,
    /No reply is drafted per case/i,
  ],
  'skills/copywriter/frameworks/site-text-we-write.md': [
    /We write every word/i, /existing text is raw material/i,
    /The client says which languages\*{0,2} \(5bf\)/i,
  ],
};
export const missing = (texts) => Object.entries(TEACH).flatMap(
  ([f, res]) => res.filter((re) => !re.test(texts[f] ?? ''))
    .map((re) => `${f}: ${re}`));

test('4rk 4rn 4rq 4rr 4rs: the packs teach the order rules', () => {
  const texts = Object.fromEntries(Object.keys(TEACH)
    .map((f) => [f, read(f)]));
  assert.deepEqual(missing(texts), []);
  for (const pack of ['account-manager', 'copywriter']) {
    assert.match(read(`skills/${pack}/SKILL.md`),
      /inside-an-order|site-text-we-write/);
  }
  for (const pack of ['client-onboarding', 'web-developer',
    'creative-director']) {
    assert.match(read(`skills/${pack}/SKILL.md`), /inside-an-order/);
  }
});

test('4rk 4rn 4rq 4rr 4rs: a framework missing a rule is caught', () => {
  const texts = Object.fromEntries(Object.keys(TEACH)
    .map((f) => [f, read(f).replace(/5 minutes/g, 'a while')]));
  assert.ok(missing(texts).length);
});

test('4rk: no change-order artifact or id is left in org or shapes', () => {
  for (const f of ['org/artifacts.json', 'org/lifecycle/planning.json',
    'org/release-policy/account-manager.json']) {
    assert.doesNotMatch(read(f), /change-order/);
  }
  assert.ok(!fs.existsSync(path.join(root,
    'skills/document-shapes/change-order.json')));
});

// 4k: two paid makes of a take at most; no seat allows a third.
const THIRD = new RegExp([
  'director may (?:allow|grant|approve)',
  '(?<![Nn]o seat )may allow (?:a third|one, with the reason)',
  'third attempt is (?:your|the) [^.]{0,30}(?:manager|director)',
  'third attempt \\(the manager', 'exception is wanted',
].join('|'), 'i');
const thirdAllowed = (f, text) => paragraphs(text)
  .filter((p) => THIRD.test(p.text)).map((p) => `${f}:${p.line}`);

test('4k: no pack or agent lets any seat allow a third make', () => {
  const found = DIRS.flatMap((d) => walk(d, [])).flatMap((f) =>
    thirdAllowed(rel(f), fs.readFileSync(path.join(root, f), 'utf8')));
  assert.deepEqual(found, []);
});

test('4k: the planted third-make wordings are caught', () => {
  for (const t of ['Only the managing director may allow\none.',
    'A third attempt is the managing director\'s decision only.',
    'any third attempt (the manager decides)',
    'Pass the sheet on if an exception is wanted.']) {
    assert.equal(thirdAllowed('x', t).length, 1, t);
  }
  assert.equal(thirdAllowed('x', 'There is no third attempt.').length, 0);
  assert.equal(thirdAllowed('x', 'No seat may allow a third.').length, 0);
});

// 4bn: the client never sees how the work was made.
const SHOWN = /show (?:the )?(?:our )?(?:hours|cost)/i;
const oneLine = (t) => t.replace(/\s+/g, ' ');

test('4bn: the owner terms show the client no hours or cost', () => {
  assert.doesNotMatch(oneLine(ownerTermsBlock()), SHOWN);
  const found = DIRS.flatMap((d) => walk(d, [])).filter((f) =>
    f.endsWith('owner-terms.md') && SHOWN.test(oneLine(
      fs.readFileSync(path.join(root, f), 'utf8'))));
  assert.deepEqual(found, []);
});

test('4bn: the planted wording is caught', () => {
  assert.match(oneLine('show the hours or cost\n the work needs'), SHOWN);
});

// A redo for our own fault is free and never one of the client's rounds.
const COUNTED = /redo inside a counted round/i;

test('4rl: no pack counts our own redo as the client\'s round', () => {
  const found = DIRS.flatMap((d) => walk(d, [])).filter((f) => COUNTED.test(
    fs.readFileSync(path.join(root, f), 'utf8').replace(/\s+/g, ' ')));
  assert.deepEqual(found, []);
  assert.match('a redo inside a counted round', COUNTED);
});

// We have no lawyer: what concerns the agency goes to the owner. A
// client's own counsel is theirs.
const OUR_COUNSEL = /\bcounsel\b/i;
const ourCounsel = (t) => OUR_COUNSEL.test(t.replace(/\s+/g, ' ')
  .replace(/client's own counsel|We have no counsel/gi, ''));

test('operations pages send our own legal questions to the owner', () => {
  const found = walk('skills/operations-manager', []).filter((f) =>
    ourCounsel(fs.readFileSync(path.join(root, f), 'utf8')));
  assert.deepEqual(found, []);
  assert.equal(ourCounsel("the agency's counsel confirms"), true);
  assert.equal(ourCounsel("the client's own\ncounsel reads it"), false);
});
