// What a test needs on the machine besides node: Python packages and
// the studio's font files. A test calls `missingNeeds` before it runs
// its cases, and says in words which one is absent and how to install
// it, instead of failing later on a value that is not there.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const FONT = new URL(
  '../../packages/studio/assets/fonts/IBMPlexSans-Regular.woff2',
  import.meta.url).pathname;

export const NEEDS = {
  opencv: { module: 'cv2', pkg: 'opencv-python-headless',
    file: 'tools/py/requirements.txt' },
  pysubs2: { module: 'pysubs2', pkg: 'pysubs2',
    file: 'tools/py/requirements.txt' } };

/** Words, one per missing item; [] when all are there. `python` is the
 * interpreter the code under test will use; `needs` are NEEDS keys;
 * `fonts` asks for the studio's font files too. */
export function missingNeeds(python, needs, { fonts = false } = {}) {
  const out = [];
  for (const k of needs) {
    const n = NEEDS[k];
    const r = spawnSync(python, ['-c', `import ${n.module}`],
      { encoding: 'utf8' });
    if (r.status !== 0) out.push(`Python package ${n.pkg} (module `
      + `${n.module}) is not installed for ${python}: pip install -r `
      + `${n.file}, or point the test's python variable at an `
      + 'environment that has it');
  }
  if (fonts && !fs.existsSync(FONT)) out.push('the studio font files are'
    + ' not fetched: run pnpm --filter @payroll/marketing-studio assets');
  return out;
}

/** The text a test shows in place of its cases when something is
 * missing. */
export const needText = (words) => `this machine lacks what the test `
  + `needs: ${words.join('; ')}`;
