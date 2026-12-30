// A verdict is the seat's object said alone (lib/strict-answer.mjs). A file
// that asks a model for a verdict never cuts the answer out of the reply from
// its first brace to its last: a seat that saw nothing quotes the form, and
// that quote would be read as its verdict.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP = /\/(node_modules|dist|tests|talk-probes|fixtures|\.next)\//;
const NOT = /\.test\.|testkit|-kit\.|standin|stand-in|strict-answer\./;
const CUT = /\\\{\[\\s\\S\]\*\\\}|\\\{\[\^\]\*\\\}|lastIndexOf\(["']\}["']\)/;
const KEYS = 'pass|stands|confirmed|settled|verdict|wrong|agrees|believed|'
  + 'met|proceed|approved';
const ASKS = new RegExp(`\\\\?["'\`](${KEYS}|takes|sign|usable)\\\\?["']\\s*:`);
const READS = new RegExp(`\\.(${KEYS})\\b`);

/** The source files under `dir`, the built and the borrowed left out. */
const files = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { withFileTypes: true }).flatMap((e) => {
  const f = `${dir}/${e.name}`;
  if (SKIP.test(`${f}/`)) return [];
  if (e.isDirectory()) return files(f);
  return e.isFile() && /\.(mjs|ts)$/.test(f) && !NOT.test(f) ? [f] : [];
});

test('no reader of a verdict cuts it out of the reply', () => {
  const cut = [...files('tools'), ...files('packages')].filter((f) => {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    return CUT.test(s) && (ASKS.test(s) || READS.test(s));
  });
  assert.deepEqual(cut, []);
});

// Who may read an answer from the first brace to the last, by a pattern or
// by madeOf/madeJson: made content, which the seat named judges next.
const MADE = {
  'answer-arrived': 'whether a paid answer came at all; its step checks it',
  'app-look/seat': 'the directions brief; the director reviews the set',
  'card-meaning': 'a card corrected; the meaning read reads it again',
  'card-prompt-write': 'a drafted prompt and its crops; the second reading',
  'card-steps': 'a card mended; the rule read reads it',
  'cast-of': 'the cast fields; the picture judge reads the picture',
  'chat-seat': 'the maker\'s outcomes; the reviewer reads the reply',
  'concept-bar-talk': 'concepts reworked; the concept bar judges them',
  'concept-cards': 'four concept cards; the concept judge scores them',
  'concept-wire': 'website concepts; the concept judge and bar score them',
  'document-sheet': 'a document sheet; the checker seat reads it',
  'film-remake': 'a shot written again; the film bar judges the film',
  'gen-loop-record': 'the adjusted draft; the delivery check and review',
  'gen-loop-session': 'the outcomes of an adjust; the reviewer',
  'logo-correct': 'the corrected sheet; the logo review judges it',
  'logo-routes': 'logo routes; the idea and route checks, then the pick',
  'own-module-step': 'a browser module; the build and the site review',
  'prompt-set': 'drafted and mended prompts; the reading of the set',
  'read-back-talk': 'the page of the brief; the account manager takes it',
  'site-build/design': 'the design system; the site review judges it',
  'site-seat': 'website pages (talk steps are strict); the gate and review',
  'social-direct': 'picture scenes; the piece review judges the picture',
  'social-directions': 'design directions; the creative director picks',
  'social-film-script': 'a film script; the buyer reads it (readScript)',
  'social-genfilm-mend': 'a shot mended; the take judge looks again',
  'social-genfilm-parts': 'the list of parts; the film judge reads the film',
  'social-layout': 'a layout or a list; the layout checks and review',
  'social-lock': 'the main person of a take; the maker confirms the take',
  'social-monitors': 'where the screens are; the piece review',
  'strategy-statements': 'statements; the statement gates and review',
  'studies-choice': 'website studies; the studies gates and the director',
  'web-guide': 'a guide in fixed fields; code checks each field',
  'website-interaction': 'the interaction build; its review seat',
  'website-motion-film': 'a film plan; the site review judges the film',
  'website-motion-maker': 'the scenes; the site review judges the motion',
};
const MADE_READ = /import \{[^}]*\bmade(Of|Json)\b[^}]*\}/;

test('a reader that allows words beside the object reads only made content',
  () => {
    const cut = files('tools').filter((f) => {
      const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return CUT.test(s) || MADE_READ.test(s);
    }).map((f) => f.replace(/^tools\/(lib\/)?|\.mjs$/g, ''));
    assert.deepEqual(cut.sort(), Object.keys(MADE).sort());
  });
