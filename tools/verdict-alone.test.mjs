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

// What still reads from the first brace to the last makes content, which
// the seat named judges afterwards. A reader of a verdict never joins them.
const MAKES = {
  'cast-of': 'the cast fields; the picture judge reads the picture',
  'concept-cards': 'four concept cards; the concept judge scores them',
  'concept-wire': 'website concepts; the concept judge and bar score them',
  'film-remake': 'a shot written again; the film bar judges the film',
  'logo-correct': 'the corrected sheet; the logo review judges it',
  'logo-routes': 'logo routes; the idea and route checks, then the pick',
  'site-build/design': 'the design system; the site review judges it',
  'social-direct': 'picture scenes; the piece review judges the picture',
  'social-film-script': 'a film script; the buyer reads it (readScript)',
  'social-genfilm-mend': 'a shot mended; the take judge looks again',
  'social-genfilm-parts': 'the list of parts; the film judge reads the film',
  'social-layout': 'a layout or a list; the layout checks and review',
  'social-monitors': 'where the screens are; the piece review',
  'strategy-statements': 'statements; the statement gates and review',
  'web-guide': 'a guide in fixed fields; code checks each field',
  'website-motion-film': 'a film plan; the site review judges the film',
  'website-motion-maker': 'the scenes; the site review judges the motion',
};

test('the first-to-last-brace pattern stands only where content is made',
  () => {
    const cut = files('tools').filter((f) => CUT.test(fs.readFileSync(
      path.join(ROOT, f), 'utf8')))
      .map((f) => f.replace(/^tools\/(lib\/)?|\.mjs$/g, ''));
    assert.deepEqual(cut.sort(), Object.keys(MAKES).sort());
  });
