#!/usr/bin/env node
// Deletes exactly the files of the GO list, with what goes with them.
//   node tools/clean-up-delete.mjs                 dry: says what it would do
//   node tools/clean-up-delete.mjs --apply         does it, if nothing refuses
//   [--root dir] [--list go.txt] [--mends mends.json] [--report file]
// It refuses while a file that stays still needs one that goes.
// LEDGER.md is never edited.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { plan } from './clean-up/plan.mjs';
import { dropEntries } from './clean-up/registers.mjs';

const JOINED = 'docs/verification/clean-up-code/joined';
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};

export function apply(root, result) {
  for (const [f, text] of result.edits) {
    fs.writeFileSync(path.join(root, f), text);
  }
  for (const f of result.gone) {
    fs.rmSync(path.join(root, f), { force: true });
    let dir = path.dirname(path.join(root, f));
    while (dir !== root && !fs.readdirSync(dir).length) {
      fs.rmdirSync(dir);
      dir = path.dirname(dir);
    }
  }
}

// hand registers lose the entries of the files that go
function registers(root, result, files) {
  const gone = new Set(result.gone);
  for (const entry of files) {
    // a register may name its files from a folder: [file, folder]
    const [f, base] = [entry].flat();
    const names = base ? new Set(result.gone.filter((g) => g.startsWith(base))
      .map((g) => g.slice(base.length))) : gone;
    const was = result.edits.get(f)
      ?? fs.readFileSync(path.join(root, f), 'utf8');
    const now = dropEntries(was, names);
    if (now !== was) result.edits.set(f, now);
  }
}

// mends of text the plan itself rewrites, put right after it
function late(root, result, mends) {
  for (const { file, find, replace } of mends) {
    const [a, b] = [find, replace].map((t) => [t].flat().join(''));
    const was = result.edits.get(file)
      ?? fs.readFileSync(path.join(root, file), 'utf8');
    if (was.includes(a)) result.edits.set(file, was.replace(a, () => b));
    else result.problems.push(`late mend not found in ${file}: ${a}`);
  }
}

const report = (r) => [
  `listed to go ${r.listed.length}; gone already ${r.missing.length}`,
  `deleted in all ${r.gone.length} (tests, helpers, packages included)`,
  `whole packages ${r.packages.length}: ${r.packages.join(' ')}`,
  `files rewritten ${r.edits.size}; test cases removed ${r.cases.length}`,
  `refusals ${r.problems.length}`,
  '', '## refusals', ...r.problems, '', '## rewritten', ...r.edits.keys(),
  '', '## test cases removed', ...r.cases, '', '## deleted', ...r.gone,
  '', '## listed but not there', ...r.missing];

export function main(root) {
  const lines = (f) => fs.readFileSync(path.join(root, f), 'utf8')
    .split('\n').filter((l) => l && !l.startsWith('#'));
  const conf = JSON.parse(fs.readFileSync(path.join(root,
    arg('--mends', `${JOINED}/mends.json`)), 'utf8'));
  const result = plan({ root, ...conf,
    go: lines(arg('--list', `${JOINED}/go.txt`)) });
  registers(root, result, conf.registers ?? []);
  late(root, result, conf.late ?? []);
  const out = arg('--report');
  if (out) fs.writeFileSync(out, `${report(result).join('\n')}\n`);
  for (const l of report(result).slice(0, 5)) console.log(l);
  if (!process.argv.includes('--apply')) {
    console.log('dry run: nothing written');
  } else if (result.problems.length) {
    console.log('refused: nothing written');
    return 1;
  } else {
    apply(root, result);
    // files written from the code are written again from what stays; their
    // writers read git's list, so the removals are staged first
    if (conf.after?.length) {
      execFileSync('git', ['rm', '-q', '-r', '--cached', '--ignore-unmatch',
        '--', ...result.gone], { cwd: root });
    }
    for (const line of conf.after ?? []) {
      execFileSync(process.execPath, ['--import', 'tsx',
        ...line.split(' ')], { cwd: root });
    }
  }
  return result.problems.length ? 1 : 0;
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(path.resolve(arg('--root', process.cwd())));
}
