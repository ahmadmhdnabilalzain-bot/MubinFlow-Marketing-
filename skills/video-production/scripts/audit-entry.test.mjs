// Each command-line check runs from a folder with a space or Arabic in
// its name, as a client's working folder may have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skills = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPTS = [
  'arabic-editor/scripts/sector-claims-scan.mjs',
  'community-manager/scripts/coordination-flags.mjs',
  'community-manager/scripts/rates.mjs',
  'community-manager/scripts/reply-lint.mjs',
  'cro-specialist/scripts/consent-reach.mjs',
  'logo-designer/scripts/logo-checks.mjs',
  'marketing-strategist/scripts/mix-floor.mjs',
  'performance-lead/scripts/multiple-tests.mjs',
  'trend-analyst/scripts/check-culture-claims.mjs',
  'trend-analyst/scripts/check-trend-signal.mjs',
  'video-production/scripts/flash-screen.mjs',
];
const root = realpathSync(mkdtempSync(join(tmpdir(), 'entry-')));

for (const script of SCRIPTS) {
  test(`${script} answers from "my work ملف"`, () => {
    const [pack, , file] = script.split('/');
    const dir = join(root, 'my work ملف', pack);
    cpSync(join(skills, pack, 'scripts'), dir, { recursive: true });
    const r = spawnSync(process.execPath, [join(dir, file)],
      { encoding: 'utf8', input: '' });
    assert.notEqual(`${r.stdout}${r.stderr}`, '');
  });
}
