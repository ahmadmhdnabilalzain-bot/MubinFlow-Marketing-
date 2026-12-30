#!/usr/bin/env node
// The list of unused code of one version, made again by one command:
//   npm run unused            (the tree you stand in)
//   node tools/unused/find.mjs --root <tree> --out <dir>
// It reads tracked files only, runs nothing and deletes nothing.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { listUnused } from './lists.mjs';
import { writeLists } from './write.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = path.resolve(arg('--root', process.cwd()));
  const out = path.resolve(arg('--out',
    path.join(root, 'docs/verification/clean-up-code')));
  const result = listUnused(root);
  for (const line of writeLists(out, result)) console.log(line);
}
