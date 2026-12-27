// An agent is never told to be two people: every prompt that says "You are
// the <role>" names the seat it is sent to. The walk reads every source
// file; a prompt it finds that no row below accounts for fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { reviewTask } from './lib/make-concept.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const AGENTS = json('org/org.json').agents;
const SKIP = /node_modules|fixtures|talk-probes|dist|testkit|\.test\./;

const walk = (d) => fs.readdirSync(path.join(ROOT, d),
  { withFileTypes: true }).flatMap((e) => {
  const at = `${d}/${e.name}`;
  if (SKIP.test(e.name)) return [];
  return e.isDirectory() ? walk(at)
    : [at].filter((f) => /\.(mjs|tsx?)$/.test(f));
});

const sources = () => ['tools',
  ...fs.readdirSync(path.join(ROOT, 'packages'))
    .map((p) => `packages/${p}/src`)
    .filter((d) => fs.existsSync(path.join(ROOT, d)))].flatMap(walk);

/** `file role` for each "You are the <agent>" written out in the code. */
function named() {
  const out = new Set();
  for (const file of sources()) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    for (const after of text.split('You are the ').slice(1)) {
      const a = AGENTS.find((x) => after.startsWith(x.id)
        || after.toLowerCase().startsWith(x.title.toLowerCase()));
      if (a) out.add(`${file} ${a.id}`);
    }
  }
  return [...out].sort();
}

/** `file expr` for each "You are the ${expr}" written as a template. */
function templated() {
  const out = new Set();
  for (const file of sources()) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    for (const m of text.matchAll(/You are (?:the )?\$\{([^}]+)\}/g)) {
      out.add(`${file} ${m[1].replaceAll(/\s+/g, ' ')}`);
    }
  }
  return [...out].sort();
}

const S = 'packages/marketing/src/marketing/services';
const L = 'tools/lib';
/** For each: where the code shows that seat is the one asked. */
const SENT = {
  [`${L}/app-look/review.mjs creative-director`]:
    [`${L}/app-look/seat.mjs`, "DIRECTOR = 'creative-director'"],
  [`${L}/card-prompt-write.mjs generation-specialist`]:
    [`${L}/card-prompt-record.mjs`, "WRITER_SEAT = 'generation-specialist'"],
  [`${L}/cd-judge.mjs creative-director`]:
    ['tools/floor-social.mjs', "role: 'creative-director'"],
  [`${L}/concept-wire.mjs creative-director`]:
    [`${L}/concept-wire.mjs`, "'creative-director'"],
  [`${L}/interaction-trial.mjs creative-director`]:
    [`${L}/interaction-trial.mjs`, "role: 'creative-director'"],
  [`${L}/maker-write.mjs generation-specialist`]:
    [`${L}/prompt-write.mjs`, "models['generation-specialist']"],
  [`${L}/site-build/design.mjs web-developer`]:
    [`${L}/site-build/design.mjs`, 'web-developer'],
  [`${L}/social-layout-brief.mjs graphic-designer`]:
    [`${L}/social-layout-agent.mjs`, "seat: 'graphic-designer'"],
  [`${L}/website-build-maker.mjs web-developer`]:
    [`${L}/website-build-maker.mjs`, "'web-developer'"],
  [`${S}/floor-guide-prompts.ts creative-director`]:
    [`${S}/floor-guide-seats.ts`,
      'MARKETING_FLOOR_CHECKER = "creative-director"'],
  [`${S}/floor-guide-prompts.ts web-developer`]:
    [`${S}/floor-guide-seats.ts`,
      'MARKETING_FLOOR_WRITER = "web-developer"'],
  // the ruler above both is worked out from the org: asked below
  [`${S}/floor-guide-talks.ts managing-director`]:
    [`${S}/floor-guide-talks.ts`, 'marketingTalkRuler('],
};

/** For each template: where the code shows that the same value is the
 * seat the call goes to. */
const FILLED = {
  [`packages/arabic-gate/src/protocol.ts role === "editor" ? `
    + `"Arabic editor" : "second " + "reviewer, on a stronger model,"`]:
    ['packages/arabic-gate/src/judge.ts', 'reviewTask(role,'],
  [`${S}/talks-c.ts by`]: [`${S}/talks-c.ts`, 'return say(by,'],
  'packages/worker-service/src/support-draft.ts seat':
    ['packages/worker-service/src/support-draft.ts',
      'SUPPORT_SYSTEM(a.seat,'],
  [`${L}/adjust-check.mjs role`]: [`${L}/adjust-check.mjs`, 'model(role)'],
  [`${L}/approval-seats.mjs i.seat`]:
    [`${L}/approval-seats.mjs`, 'modelOfSeat(i.seat'],
  [`${L}/door-ab-run.mjs role`]:
    ['tools/door-ab.mjs', 'system: SYSTEM(b.role)'],
  [`${L}/live-run-table.mjs seat`]:
    [`${L}/live-run-table.mjs`, 'task: vet(role,'],
  [`${L}/make-concept.mjs signerTitle()`]:
    [`${L}/make-concept.mjs`, '.find((a) => a.id === SIGNER).title'],
  [`${L}/open-talk.mjs agents().find((a) => a.id === id) .title`]:
    [`${L}/open-talk.mjs`, 'system: ownWords(who)'],
  [`${L}/pool-exam-run.mjs role`]:
    [`${L}/pool-exam-run.mjs`, 'system: SYSTEM(role)'],
  [`${L}/read-back.mjs READ_BACK_SEAT`]:
    [`${L}/read-back.mjs`, 'seat: READ_BACK_SEAT'],
  [`${L}/rule-talks.mjs READER`]: [`${L}/rule-talks.mjs`, 'opener: READER'],
  [`${L}/rule-talks.mjs seat`]:
    [`${L}/rule-talks.mjs`, 'word(o, s.draft.by,'],
  [`${L}/rule-talks.mjs t.ruler`]:
    [`${L}/rule-talks.mjs`, 'You are the ${t.ruler}'],
  [`${L}/rule-talks.mjs who`]:
    [`${L}/rule-talks.mjs`, 'have: async (who, t)'],
  [`${L}/second-read.mjs seat`]:
    [`${L}/second-read.mjs`, "'--role', seat, '--read',"],
  [`${L}/talk-say.mjs seat`]: [`${L}/talk-say.mjs`, 'role: seat,'],
};

test('every templated role prompt is one this test accounts for', () => {
  assert.deepEqual(templated(), Object.keys(FILLED).sort());
  for (const [row, [file, proof]] of Object.entries(FILLED)) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(text.includes(proof), `${row}: ${file} lacks ${proof}`);
  }
});

test('every prompt that names a role is one this test accounts for', () => {
  assert.deepEqual(named(), Object.keys(SENT).sort());
});

test('each such prompt goes to the seat it names', () => {
  for (const [row, [file, proof]] of Object.entries(SENT)) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(text.includes(proof), `${row}: ${file} lacks ${proof}`);
  }
});

test('the floor ruler is the seat its prompt names', async () => {
  const m = await import(`../${S}/floor-guide-talks.ts`);
  assert.equal(m.FLOOR_TALK_RULER, 'managing-director');
});

test('the concept review speaks to whoever signs the concept', () => {
  const { signOff } = json('org/artifacts.json').artifacts
    .find((a) => a.id === 'website-concept');
  const title = AGENTS.find((a) => a.id === signOff).title.toLowerCase();
  for (const body of [{}, { cardPick: { id: 'card-s-1' } }]) {
    const task = reviewTask(body, null, null);
    assert.equal(/^You are the ([a-z ]+)\./.exec(task)?.[1], title);
  }
});

test('the floor guideline seats are told their own role and task', () => {
  const seats = fs.readFileSync(path.join(ROOT, S, 'floor-guide-seats.ts'),
    'utf8');
  const prompts = fs.readFileSync(path.join(ROOT, S,
    'floor-guide-prompts.ts'), 'utf8');
  for (const [role, task] of [['WRITER', /and write the guidelines/],
    ['CHECKER', /second reader of the floor guidelines/]]) {
    const id = new RegExp(`MARKETING_FLOOR_${role} = "([a-z-]+)"`)
      .exec(seats)[1];
    const said = new RegExp(`FLOOR_${role}_SYSTEM = \\[([\\s\\S]*?)\\]\\.join`)
      .exec(prompts)[1].replaceAll(/"[,+]?\s+"/g, ' ');
    const told = /You are the ([a-z ]+?) of/.exec(said)[1];
    assert.equal(told.replaceAll(' ', '-'), id, role);
    assert.match(said, task, role);
  }
});
