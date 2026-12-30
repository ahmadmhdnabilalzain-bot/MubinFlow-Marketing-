// A check of the source, not a run: every place that can hold a talk names
// what gives its list a home (LEDGER 5ef). A new place or talk kind with no
// home named fails here. The roads are run in talk-told-home and
// opening-talk-silent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const LIB = path.join(HERE, 'lib');
const RUNS = new RegExp('(?<![\\w.])(settle|settleSoFar|seatTalk'
  + '|judgeTalk|received|askerCheck)\\(');
/** A talk engine a module takes its runner from. */
const ENGINE = new RegExp(`from ['"]\\.{1,2}/(\\.\\./)?(talks|talk-seat`
  + `|talk-seats|talk-say|judge-talk|talk-unfinished)\\.mjs['"]`);
const SKIP = /(testkit|standin|cases|fixture|\.test)/;

/** module -> [the module that gives the home, the call it gives it with].
 * `own`: the road files its own row (the second entry names that code). */
const TOLD = {
  'approval-talks.mjs': ['approval-run.mjs', 'atHome'],
  'chat-answered.mjs': ['chat-talk.mjs', 'unfinished'],
  'arabic-talk.mjs': ['arabic-talk.mjs', 'atHome'],
  'brief-arabic-talk.mjs': ['brief-arabic.mjs', 'atHome'],
  'build-talk.mjs': ['build-talk.mjs', 'atHome'],
  'card-preview-talk.mjs': ['card-preview-talk.mjs', 'atHome'],
  'cards-drop-talk.mjs': ['cards-talk.mjs', 'atHome'],
  'cards-talk.mjs': ['cards-talk.mjs', 'atHome'],
  'chat-talk.mjs': ['chat-talk.mjs', 'unfinished'],
  'concept-bar-talk.mjs': ['concept-bar-talk.mjs', 'unfinished'],
  'concept-edit-talk.mjs': ['concept-edit-talk.mjs', 'unfinished'],
  'concept-talk.mjs': ['concept-talk.mjs', 'unfinished'],
  'contact-talk.mjs': ['contact-talks-file.mjs', 'homed'],
  'copy-review-talk.mjs': ['copy-review-talk.mjs', 'atHome'],
  'film-bar-talk.mjs': ['film-bar-talk.mjs', 'atHome'],
  'gen-loop-talk.mjs': ['gen-loop.mjs', 'atHome'],
  'guide-audit.mjs': ['guide-audit.mjs', 'fileTalks'],
  'hand-over.mjs': ['hand-over.mjs', 'atHome'],
  'interaction-ruling.mjs': ['website-interaction.mjs', 'atHome'],
  'interaction-trial.mjs': ['interaction-trial.mjs', 'atHome'],
  'lettering-pick.mjs': ['lettering-pick.mjs', 'atHome'],
  'made-talk.mjs': ['gen-loop.mjs', 'atHome'],
  'make-talk.mjs': ['make-talk.mjs', 'talksAt'],
  'media-take.mjs': ['media-talk.mjs', 'atHome'],
  'media-talk.mjs': ['media-talk.mjs', 'atHome'],
  'open-talk.mjs': ['open-talk.mjs', 'readKept'],
  'opening-receipt.mjs': ['opening-receipt.mjs', 'atHome'],
  'opening-talk.mjs': ['opening-talk.mjs', 'atHome'],
  'own-module-step.mjs': ['own-module-step.mjs', 'atHome'],
  'page-review-talk.mjs': ['page-review-talk.mjs', 'unfinished'],
  'pair-talk.mjs': ['pair-talk.mjs', 'atHome'],
  'people-talk.mjs': ['people-talk.mjs', 'atHome'],
  'picture-talk.mjs': ['picture-talk.mjs', 'atHome'],
  'preview-talk.mjs': ['preview-talk.mjs', 'atHome'],
  'read-back-talk.mjs': ['read-back-talk.mjs', 'atHome'],
  'rich-ask.mjs': ['website-makers.mjs', 'fileTalks'],
  'rule-talks.mjs': ['rule-filed.mjs', 'atHome'],
  'screen-choice.mjs': ['screen-choice-command.mjs', 'atHome'],
  'second-read.mjs': ['second-read.mjs', 'atHome'],
  'site-arabic-confirm.mjs': ['site-arabic-confirm.mjs', 'atHome'],
  'site-legal-talk.mjs': ['site-talk.mjs', 'atHome'],
  'site-return-talk.mjs': ['site-talk.mjs', 'atHome'],
  'site-ruled.mjs': ['site-talk.mjs', 'atHome'],
  'site-used.mjs': ['site-used.mjs', 'atHome'],
  'social-buyer-profile.mjs': ['social-order-context.mjs', 'orderTalks'],
  'social-direct.mjs': ['social-comment-ports.mjs', 'orderTalks'],
  'social-directions.mjs': ['social-directions.mjs', 'unfinished'],
  'social-film-talk.mjs': ['social-film-talk.mjs', 'atHome'],
  'social-ideas-first.mjs': ['social-order-context.mjs', 'orderTalks'],
  'social-lock.mjs': ['social-order-context.mjs', 'orderTalks'],
  'social-order-judge.mjs': ['social-order-context.mjs', 'orderTalks'],
  'strategy-statements.mjs': ['strategy-statements.mjs', 'fileTalks'],
  'study-talk.mjs': ['study-talk.mjs', 'fileTalks'],
  'talk-say.mjs': ['talk-say.mjs', 'atHome'],
  'talk-seat.mjs': ['talk-seat.mjs', 'atHome'],
  'website-interaction.mjs': ['website-interaction.mjs', 'atHome'],
  'wish-checks.mjs': ['talk-say.mjs', 'atHome'],
};

/** Helpers that run a talk on a list their caller has already homed. */
const HELPERS = new Set(['judge-talk.mjs', 'talk-maker.mjs', 'talk-seats.mjs',
  'talk-unfinished.mjs', 'talks.mjs', 'talk-gate.mjs', 'talk-rework.mjs']);

/** Not yet told, each with who is mending it. It ends empty: a module
 * that is told leaves this list. */
const WAITING = {
  'comment-reading.mjs': 'the wish-talk branch (comment reading rewritten)',
  'comment-take.mjs': 'the wish-talk branch (comment reading rewritten)',
  'document-sheet-talk.mjs': 'the door branch (documents with no sheet)',
  'gap-handover.mjs': 'no live caller homes its list yet',
};

const read = (file) => fs.readFileSync(path.join(LIB, file), 'utf8')
  .replace(/^\s*(\/\/|\/?\*).*$/gm, '');

/** Every module under lib that runs a talk. */
const holders = () => fs.readdirSync(LIB, { recursive: true }).map(String)
  .filter((f) => f.endsWith('.mjs') && !SKIP.test(f) && !HELPERS.has(f))
  .filter((f) => RUNS.test(read(f)) && ENGINE.test(read(f))).sort();

test('by source: every place that holds a talk says what homes it', () => {
  const lost = holders().filter((f) => !TOLD[f] && !WAITING[f]);
  assert.deepEqual(lost, [], 'a held talk here tells nobody');
});

test('by source: the home named is really given', () => {
  for (const [module, [by, call]] of Object.entries(TOLD)) {
    assert.ok(fs.existsSync(path.join(LIB, module)), `${module} is gone`);
    assert.ok(new RegExp(`(?<![\\w]|\\w\\.)${call}\\(`).test(read(by)),
      `${module}: ${by} no longer calls ${call}`);
  }
});

test('no allowance says a talk may tell nobody', () => {
  for (const why of Object.values(WAITING)) {
    assert.doesNotMatch(why, /tells? nobody/i);
  }
  for (const f of Object.keys(WAITING)) {
    assert.ok(!TOLD[f], `${f} is both told and waiting`);
    assert.ok(holders().includes(f), `${f} holds no talk: take it off`);
  }
});

test('by source: every talk kind of the tools road has a told place', () => {
  const root = path.resolve(HERE, '..');
  const { channels } = JSON.parse(fs.readFileSync(
    path.join(root, 'org', 'talk-channels.json'), 'utf8'));
  const known = new Set([...Object.keys(TOLD), ...Object.keys(WAITING),
    ...HELPERS]);
  const named = (id) => [...known].some((f) => read(f).includes(`'${id}'`));
  const lost = channels.filter((c) => c.road === 'tools' && c.built
    && !c.sites.some((s) => known.has(s.replace(/^tools\/lib\//, '')))
    && !named(c.id)).map((c) => c.id);
  assert.deepEqual(lost, [], 'a talk kind with no place that tells');
});

/** The writers that can file a row with no job known. A new one is a
 * row nobody can tie to an order. */
const NO_ORDER = ['held-list.mjs', 'talk-row.mjs'];

test('by source: who files a row with no job known is named', () => {
  const taken = /from '\.\/job-name\.mjs'/;
  assert.match("import { NO_JOB } from './job-name.mjs';", taken);
  const got = fs.readdirSync(LIB, { recursive: true }).map(String)
    .filter((f) => f.endsWith('.mjs') && !SKIP.test(f))
    .filter((f) => taken.test(read(f))
      && /jobName\(|\?\? NO_JOB/.test(read(f))).sort();
  assert.deepEqual(got, NO_ORDER);
});
