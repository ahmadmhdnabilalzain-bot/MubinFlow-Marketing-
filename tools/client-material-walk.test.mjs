// The walk: no code reads a client's uploads or filed pictures for use
// except through the door. A file that reads them uses a door function.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const READS = new RegExp('\\b(signed\\w*|said|chat|intake\\??|st|s|c)'
  + '\\??\\.uploads\\b|[\'"]web-material[\'"]');
const DOOR = new RegExp('\\b(usableUploads|sentFiles|refusals|'
  + 'marketingUsableMaterial|marketingMarkUploads|marketingLookGate|'
  + 'marketingUploadsNotRefused|'
  + 'refileIntake)\\b');
/** The door itself, and what takes material in before any use of it. */
const TAKES_IN = [/\/services\/consent-[a-z-]+\.ts$/,
  /\/services\/intake-chat(-[a-z]+)?\.ts$/,
  /\/services\/intake-(needs|material-door)\.ts$/,
  /\/services\/toolhost-material\.ts$/, /\/ports\/collections\.ts$/,
  // picks which upload is their logo line's; its use is logo-host's door
  /\/services\/intake-logo-file\.ts$/,
  /runner\/src\/intake-agents\.ts$/,
  // intake's own book-keeping: which line names which file, what was
  // read of it and a print of the record; none hands a file on
  /\/services\/intake-(lines|unread|verdict)\.ts$/,
  // colour figures code counted as the logo came in; no file is handed on
  /\/services\/intake-logo-colours\.ts$/,
  // the closing read's look at what was just taken in; a file the client
  // removed goes by name only (intake-removed-file.test.ts)
  /\/services\/intake-prove\.ts$/];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name))
    : [path.join(dir, e.name)]));
const source = () => [
  ...fs.readdirSync(path.join(ROOT, 'tools'))
    .map((f) => path.join(ROOT, 'tools', f)),
  ...walk(path.join(ROOT, 'tools/lib')),
  ...fs.readdirSync(path.join(ROOT, 'packages'))
    .map((p) => path.join(ROOT, 'packages', p, 'src'))
    .filter((d) => fs.existsSync(d) && !/connect-|media-gen/.test(d))
    .flatMap(walk),
].filter((f) => /\.(mjs|ts)$/.test(f) && !/\.test\.|testkit/.test(f)
  && !/packages\/contract\//.test(f));

export const bypasses = (name, text) => READS.test(text)
  && !DOOR.test(text) && !TAKES_IN.some((r) => r.test(name));

test('every reader of client material goes through the door', () => {
  const bad = source().map((f) => path.relative(ROOT, f))
    .filter((f) => bypasses(f, fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(bad, []);
});

test('planted: a reader that skips the door is named', () => {
  assert.equal(bypasses('tools/lib/x.mjs', 'for (const u of s.uploads)'),
    true);
  assert.equal(bypasses('tools/lib/x.mjs',
    "store.list(c, 'web-material')"), true);
  assert.equal(bypasses('tools/lib/x.mjs',
    'usableUploads(signed.uploads)'), false);
});
