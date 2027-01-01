// Every road that hands a ruling to a maker takes the words from one place
// (lib/ruled-order.mjs): every standing ruling, then the refused work. The
// files that read a ruling are found in the code; each is named here, and
// one that is not named, or words its own order, turns this red.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sources } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const READS = /ruledText\(|rulingOf\(|kind === 'ruling'/;
// the manager's words picked out of the turns and sent on as they are
const OWN = /find(Last)?\(\(x\)\s*=>\s*x\.kind === 'ruling'\)\??\.text/;
const ONE = /\b(orderText|orderOf|withRefused)\(/;

/** Roads whose words go to a maker: each through the one function. */
const MAKERS = ['brief-arabic-talk', 'build-talk', 'concept-talk',
  'interaction-trial', 'media-talk', 'opening-receipt', 'people-talk',
  'site-ruled',
  'social-ideas-first', 'study-talk', 'talk-ruling', 'talk-shelf',
  'wish-checks'];
/** Mended on its own branch; the list is empty when step 2 ends. */
const ELSEWHERE = { 'contact-talk': 'claude/w-contact-check',
  'page-review-talk': 'claude/w-talks-d',
  'preview-talk': 'claude/w-talks-release' };
/** Reads a ruling and hands no maker its words. */
const NO_MAKER = {
  'adjust-check': 'asks whether a ruling is there',
  'approval-same': 'shows the manager their own earlier rulings',
  'approval-talks': 'asks whether a ruling is there',
  'approve-remake': 'marks the piece remade on the ruling; the maker has '
    + 'the engine\'s order',
  'build-ruled': 'asks whether a ruling is there',
  'card-preview-talk': 'shows the reader the ruling; the maker has the '
    + 'engine\'s order',
  'card-held': 'asks whether a ruling is there',
  'cards-talk': 'records why a card was dropped',
  'comment-take': 'the case for the senior: no maker acts',
  'contact-hard': 'the row a person reads',
  'contact-hold': 'asks whether a ruling is there',
  'copy-review-talk': 'asks whether a ruling is there',
  'count-talk-calls': 'counts turns',
  'film-bar-talk': 'a ruling that the film stands, and the asker\'s check',
  'floor-hold': 'the row a person reads',
  'gen-loop-talk': 'the asker\'s check of the new draft',
  'hand-in': 'the row that names the maker who hands a piece in',
  'talk-against': 'why a ruled document is not taken on',
  'talk-held': 'whether the talk is held',
  'talk-baseline': 'marks what a ruling was made on; the maker has the '
    + 'engine\'s order',
  'read-back-talk': 'marks the page written on the ruling; the writer '
    + 'has the engine\'s order',
  'ledger-digest': 'a ledger entry, no talk',
  'make-count': 'counts releases after a ruling',
  'made-talk': 'asks whether a ruling is there',
  'media-rows': 'the row a person reads',
  'media-take': 'counts rulings, to date a take',
  'pair-talk': 'the asker\'s check of the new piece; the maker has the '
    + 'engine\'s order',
  'own-module-step': 'the reviewer reads the module against the ruling; '
    + 'the maker has the engine\'s order',
  'picture-talk': 'the ruled review a person reads',
  'ruled-order': 'the one function',
  'screen-choice': 'asks whether a ruling is there',
  'social-film-talk': 'marks the rewrite made on the ruling; the writer has '
    + 'the engine\'s order',
  'talk-asker': 'asks whether a ruling is there',
  'talk-due': 'the clock',
  'talk-maker': 'marks what was ruled on',
  'talk-manager': 'what the manager is asked',
  'talk-rework': 'reads the turns since the ruling; the writer has the '
    + 'engine\'s order',
  'talk-points': 'names which kind of message a turn is',
  'talk-question': 'finds the ruling in force; the question goes to the '
    + 'manager',
  'talk-ruled': 'asks whether a ruling is there',
  'talk-seats': 'gives the words to the roads named here',
  'talk-superseded': 'files a released finding again as the ruling; the '
    + 'maker has the engine\'s order',
  'talk-second': 'what the manager is asked again',
  'talk-state': 'what a talk means',
  'talk-unfinished': 'who is asked next',
  'talks': 'asks whether a ruling is there',
};

const found = sources(path.join(ROOT, 'tools'))
  .filter((f) => !/testkit|talk-probes|fixtures|\.test\./.test(f))
  .map((f) => ({ name: path.basename(f, '.mjs'),
    text: fs.readFileSync(f, 'utf8') }))
  .filter((f) => READS.test(f.text) || MAKERS.includes(f.name));

test('every file that reads a ruling is named', () => {
  assert.deepEqual(found.map((f) => f.name).filter((n) => !MAKERS.includes(n)
    && !ELSEWHERE[n] && !NO_MAKER[n]), []);
});

test('every road to a maker calls the one function', () => {
  assert.deepEqual(MAKERS.filter((n) => !found.some((f) => f.name === n
    && ONE.test(f.text))), []);
});

test('no road to a maker words the ruling itself', () => {
  assert.deepEqual(found.filter((f) => MAKERS.includes(f.name)
    && f.name !== 'talk-ruling' && OWN.test(f.text)).map((f) => f.name), []);
});
