// The version of the app's screens is the bytes of what the maker hands in:
// a change of look alone is new work, and the same bytes are the same.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { lookDir, partFile, screensVersion }
  from './lib/app-look/build.mjs';

test('the screens version follows the stylesheets and nothing else', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(lookDir(file), { recursive: true });
  const write = (css) => {
    fs.writeFileSync(partFile(file, 'states'), css);
    return screensVersion(file);
  };
  const first = write('a{color:red}');
  assert.equal(write('a{color:red}'), first, 'same bytes, same version');
  // a change in any part shows in the characters a talk names it by
  fs.writeFileSync(partFile(file, 'system'), 'b{}');
  const both = screensVersion(file).slice(0, 12);
  assert.notEqual(write('a{color:green}').slice(0, 12), both, 'last part');
  fs.rmSync(partFile(file, 'system'));
  write('a{color:red}');
  fs.mkdirSync(path.join(dir, 'work', 'look'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'work', 'look', 'shot.jpg'), 'captured');
  assert.equal(screensVersion(file), first, 'a capture changes nothing');
  assert.notEqual(write('a{color:blue}'), first, 'a change of look');
  assert.notEqual(write('@font-face{src:url(data:a)}'),
    write('@font-face{src:url(data:b)}'), 'a font written into it');
});
