// What the tree holds: the tracked files of one version, and their kinds.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const JS = /\.(ts|tsx|mts|cts|js|mjs|cjs|jsx)$/;
export const CODE = /\.(ts|tsx|mts|cts|js|mjs|cjs|jsx|py|sh|css|html)$/;
// half A lists these (reports, runs, trials, papers); skills are kept
const NOT_CODE_DIRS = /^(lab|jobs|docs|skills|clean-pool|internal)\//;
export const TEST = new RegExp('(\\.(test|spec)\\.[a-z]+$)|'
  + '((^|/)(test_[^/]*|conftest)\\.py$)|((^|/)[^/]*_test\\.py$)');
export const IN_TESTS = /(^|\/)(tests?|__tests__)\//;

const CLASH = /^<<<<<<< /m;
const OTHER_SIDE =
  /^(\|\|\|\|\|\|\|.*\n[\s\S]*?)?^=======\n[\s\S]*?^>>>>>>> .*\n?/gm;

export function openTree(root) {
  const files = execFileSync('git', ['ls-files', '-z'],
    { cwd: root, maxBuffer: 1 << 27 }).toString().split('\0')
    .filter((f) => f && fs.existsSync(path.join(root, f)));
  const set = new Set(files);
  const texts = new Map();
  // a half-merged version is read by its first side, and counted
  const clashed = new Set();
  const read = (f) => {
    if (!texts.has(f)) {
      const text = fs.readFileSync(path.join(root, f), 'utf8');
      if (CLASH.test(text)) clashed.add(f);
      texts.set(f, clashed.has(f) ? text.replace(OTHER_SIDE, '')
        .replace(/^<<<<<<< .*\n/gm, '') : text);
    }
    return texts.get(f);
  };
  const byBase = new Map();
  for (const f of files) {
    const b = path.posix.basename(f);
    if (!byBase.has(b)) byBase.set(b, []);
    byBase.get(b).push(f);
  }
  const size = (f) => fs.statSync(path.join(root, f)).size;
  return { root, files, set, read, byBase, size, clashed,
    unread: new Set() };
}

const SUPPORT = /(test-?kit|fake|stand-?in|fixtures?|-cases|-walk|rig)\b/;
// written for tests to use: stays as long as those tests stay
export const isSupport = (f) => f.startsWith('packages/road/')
  || SUPPORT.test(f.split('/').at(-1));

// the finder's own words about files must not change what it finds
export const isFinder = (f) => /^tools\/unused(\/|-find\.test)/.test(f);

export const isCode = (f) => CODE.test(f) && !NOT_CODE_DIRS.test(f);
