// Each command-line check runs from a folder with a space or Arabic in
// its name, as a client's working folder may have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skills = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPTS = [
  'arabic-editor/scripts/sector-claims-scan.mjs',
  'community/scripts/coordination-flags.mjs',
  'community/scripts/rates.mjs',
  'community/scripts/reply-lint.mjs',
  'logo-designer/scripts/logo-checks.mjs',
  'marketing-strategist/scripts/mix-floor.mjs',
  'performance-lead/scripts/multiple-tests.mjs',
  'trends/scripts/check-culture-claims.mjs',
  'trends/scripts/check-trend-signal.mjs',
  'video-production/scripts/flash-screen.mjs',
];
const root = realpathSync(mkdtempSync(join(tmpdir(), 'entry-')));

for (const script of SCRIPTS) {
  test(`${script} answers from "my work ملف"`, () => {
        assert.ok(existsSync(join(skills, script)), `${script} is missing`);
    const [pack, , file] = script.split('/');
    const dir = join(root, 'my work ملف', pack);
    cpSync(join(skills, pack, 'scripts'), dir, { recursive: true });
    const r = spawnSync(process.execPath, [join(dir, file)],
      { encoding: 'utf8', input: '' });
    assert.notEqual(`${r.stdout}${r.stderr}`, '');
  });
}
