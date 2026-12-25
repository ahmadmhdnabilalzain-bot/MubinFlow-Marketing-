import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

test('4rd: the scenario run files a return, a consult and an escalation',
  () => {
    const out = execFileSync(process.execPath,
      [new URL('./approvals-scenario.mjs', import.meta.url).pathname],
      { encoding: 'utf8' });
    assert.match(out, /ready together -> client-brief, brand-guidelines/);
    assert.match(out, /managing-director \| return/);
    assert.match(out, /consult \| copywriter \| return/);
    assert.match(out, /escalation \| creative-director/);
    assert.match(out, /approval \| managing-director/);
    assert.match(out, /decided by a person: 0/);
  });
