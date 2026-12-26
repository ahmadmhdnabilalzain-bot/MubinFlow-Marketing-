// A seat that writes or mends declares its work, so what was paid for it is
// kept; a channel is for reading and asking. A writing ask under a channel
// turns this red.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// the words an ask uses when it wants text made or made again
const WRITES = new RegExp('Mend it\\.|rewrite its |adjustment applied|'
  + 'Write the full |the prompt with every|rewrite the ', 'i');
const lib = path.join(import.meta.dirname, 'lib');

/** The statement a `channel:` sits in: from the blank line or function
 * above it to the next few lines. */
const around = (lines, i) => {
  let from = i;
  while (from > 0 && i - from < 14 && !/^(export |const |async |function )/
    .test(lines[from])) from -= 1;
  return lines.slice(from, i + 4).join('\n');
};

test('no ask that writes goes under a channel', () => {
  const wrong = [];
  for (const name of fs.readdirSync(lib)) {
    if (!name.endsWith('.mjs') || /testkit|standin|cases/.test(name)) continue;
    const lines = fs.readFileSync(path.join(lib, name), 'utf8').split('\n');
    const consts = lines.join('\n');
    lines.forEach((line, i) => {
      if (!/(ask|call)\(\{[^}]*channel: ['"]/.test(line)) return;
      const near = around(lines, i);
      // a task built from a named text counts by that text
      const named = [...near.matchAll(/\b([A-Z_]{4,})\b/g)].map((m) =>
        new RegExp(`const ${m[1]} =[\\s\\S]{0,400}`).exec(consts)?.[0] ?? '');
      if (WRITES.test(near) || named.some((t) => WRITES.test(t))) {
        wrong.push(`${name}:${i + 1}`);
      }
    });
  }
  assert.deepEqual(wrong, []);
});
