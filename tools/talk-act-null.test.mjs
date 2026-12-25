// A talk whose ruling buys nothing more (`act: null`) is safe only where
// the flow reads the ruling and stops. Every such flow is listed here with
// the line that does; a new one fails until it is listed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const DIR = import.meta.dirname;
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
const files = ['.', 'lib'].flatMap((d) => fs.readdirSync(path.join(DIR, d))
  .filter((f) => f.endsWith('.mjs') && !/test|standin|fixtures/.test(f))
  .map((f) => path.join(d, f)));
const found = (pattern) => files.filter((f) => pattern.test(read(f))).sort();
const same = (pattern, rows) => assert.deepEqual(found(pattern),
  Object.keys(rows).sort());
const stops = (rows) => {
  for (const [from, [reader, line]] of Object.entries(rows)) {
    assert.match(read(reader), line, `${from}: ${reader} goes on`);
  }
};

const SETS = {
  'lib/card-preview-talk.mjs': ['lib/card-preview-run.mjs',
    /paid\.verdict\?\.stands \? heldOf\(shown\)/],
  // no reading came: the case is filed for the senior, nothing is read
  'lib/comment-take.mjs': ['lib/comment-take.mjs',
    /await giveUp\(records, row, ask\);\s*return null;/],
  'lib/concept-bar-talk.mjs': ['lib/concept-bar-talk.mjs',
    /talk\.stands \? narrow : \[\]/],
  'lib/cards-talk.mjs': ['lib/cards-talk.mjs', /talk\.stands === true/],
  'lib/concept-talk.mjs': ['lib/concept-talk.mjs', /t\.stands === false/],
  // a fault goes only on a ruling that stands: against it, it stays open
  'lib/contact-talk.mjs': ['lib/contact-talk.mjs',
    /!unsettled\(t\) && t\.stands === true/],
  // the ruler is asked once the talk's rounds, and with them the makes a
  // run may buy, are used: the loop throws, and a rerun buys nothing
  // (ruling-made-thing.test.mjs)
  'lib/made-talk.mjs': ['lib/gen-loop-make.mjs',
    /if \(why\) \{[^}]*throw Object\.assign\(why/],
  'lib/judge-talk.mjs': ['lib/judge-talk.mjs', /ruledStop\(had\)/],
  'lib/make-talk.mjs': ['lib/make-talk.mjs', /if \(rejected\(t\)\) return/],
  // the ruling stops the work: the source is held for every user of it
  'lib/site-used.mjs': ['lib/talk-ruling.mjs', /if \(stopped\(t\)\) \{/],
  'lib/preview-talk.mjs': ['lib/preview-run.mjs',
    /if \(ruling\) \{\s*return \{ kind: 'ruled'/],
  'lib/picture-talk.mjs': ['lib/picture-talk.mjs', /talk\.stands === false/],
};
/** Those on the seats of judge-talk.mjs. A caller that passes no rework
 * has its ruled talk held, never filed as acted, and stops on the line:
 * own-module-step, pair-talk and website interaction pass theirs. Of the
 * rest: interaction trial and media cannot yet remake inside the run;
 * lettering's rework (logo-symbol) and screen choice's are not plugged. */
const SEATED = {
  'lib/interaction-trial.mjs': ['lib/interaction-trial.mjs',
    /if \(ruledStop\(talk\)\)/],
  'lib/logo-symbol-ports.mjs': ['lib/lettering-pick.mjs',
    /ruledStop\(talk\)\)/],
  'lib/media-talk.mjs': ['lib/media-talk.mjs',
    /ruledStop\(talk\) \? 'stopped'/],
  'lib/own-module-step.mjs': ['lib/own-module-step.mjs',
    /if \(ruledStop\(got\.talk\)\)/],
  'lib/pair-talk.mjs': ['lib/pair-talk.mjs', /if \(ruledStop\(talk\)\)/],
  'lib/screen-choice.mjs': ['lib/screen-choice.mjs', /= ruledStop\(/],
  'lib/website-interaction.mjs': ['lib/website-interaction.mjs',
    /if \(ruledStop\(talk\)\)/],
};
const BEATS = Object.fromEntries(['interface-beat.mjs', 'logo-beat.mjs',
  'pack-beat.mjs', 'templates-beat.mjs']
  .map((f) => [f, [f, /stopIfRuled\(await pairTalk\(/]]));

test('every act: null is listed with the line that stops on it', () => {
  same(/act: null\b(?!`)/, SETS);
  stops(SETS);
});

test('every flow on the judge talk\'s seats stops on a ruling', () => {
  same(/import \{[^}]*\bupSeats\b[^}]*\}\s*from '\.\/judge-talk\.mjs'/,
    SEATED);
  stops(SEATED);
});

test('every beat fails its command on a ruling against it', () => {
  same(/import \{[^}]*\bpairTalk\b/, BEATS);
  stops(BEATS);
});

/** The judges' shelf (talk-shelf.mjs): nothing inside a judge remakes a
 * piece, so a ruled one is never acted there. The two floor gates file it
 * as held for the account manager and exit 3 (floor-ruled-held.test.mjs);
 * a person's words release it, by `talk-reopen.mjs`. */
const FLOORS = Object.fromEntries(['floor-all.mjs', 'floor-gate.mjs']
  .map((f) => [f, [f, /holdRuled\(a, v\.talk\)/]]));

test('each floor gate files the hold of a ruled piece', () => {
  same(/import \{[^}]*\bholdRuled\b/, FLOORS);
  stops(FLOORS);
});
