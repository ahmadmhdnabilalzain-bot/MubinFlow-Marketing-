// A page a pool page links to is in the pool too: an agent that follows
// the link must be able to open it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMap, ruleFor, walkKnowledge, servicesOf } from
  './lib/pool-map.mjs';
import { extractLinks } from './lib/links.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export function unpooled(sources, files, read) {
  const pooled = new Set(files.filter((f) => {
    const rule = ruleFor(sources, f);
    return rule && servicesOf(rule).length > 0;
  }));
  const bad = [];
  for (const from of [...pooled].filter((f) => f.endsWith('.md'))) {
    for (const { target } of extractLinks(read(from).split('\n'))) {
      const rel = target.split('#')[0];
      if (!rel.endsWith('.md') || /^[a-z]+:/i.test(rel)) continue;
      const to = path.posix.normalize(
        path.posix.join(path.posix.dirname(from), rel));
      if (files.includes(to) && !pooled.has(to)) bad.push(`${from} -> ${to}`);
    }
  }
  return bad;
}

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('every page a pool page links to is in the pool', () => {
  const files = walkKnowledge(ROOT);
  assert.deepEqual(unpooled(loadMap(ROOT).sources, files, read), []);
});

test('a linked page left out of the pool is found', () => {
  const sources = [{ match: 'skills/a', services: ['social-content'] },
    { match: 'skills/a/b.md', services: [] }];
  assert.deepEqual(unpooled(sources, ['skills/a/a.md', 'skills/a/b.md'],
    () => '[b](b.md)'), ['skills/a/a.md -> skills/a/b.md']);
});
