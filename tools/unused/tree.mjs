// What the tree holds: the tracked files of one version, and their kinds.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const JS = /\.(ts|tsx|mts|cts|js|mjs|cjs|jsx)$/;
export const CODE = /\.(ts|tsx|mts|cts|js|mjs|cjs|jsx|py|sh|css|html)$/;
// half A lists these (reports, runs, trials, papers); skills are kept
export const NOT_CODE_DIRS = /^(lab|jobs|docs|skills|clean-pool|internal)\//;
export const TEST = new RegExp('(\\.(test|spec)\\.[a-z]+$)|'
  + '((^|/)(test_[^/]*|conftest)\\.py$)|((^|/)[^/]*_test\\.py$)');
export const IN_TESTS = /(^|\/)(tests?|__tests__)\//;

export function openTree(root) {
  const files = execFileSync('git', ['ls-files', '-z'],
    { cwd: root, maxBuffer: 1 << 27 }).toString().split('\0')
    .filter((f) => f && fs.existsSync(path.join(root, f)));
  const set = new Set(files);
  const texts = new Map();
  const read = (f) => {
    if (!texts.has(f)) {
      texts.set(f, fs.readFileSync(path.join(root, f), 'utf8'));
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
  return { root, files, set, read, byBase, size };
}

const SUPPORT = /(test-?kit|fake|stand-?in|fixtures?|-cases|-walk|rig)\b/;
// written for tests to use: stays as long as those tests stay
export const isSupport = (f) => f.startsWith('packages/road/')
  || SUPPORT.test(f.split('/').at(-1));

export const isCode = (f) => CODE.test(f) && !NOT_CODE_DIRS.test(f);
