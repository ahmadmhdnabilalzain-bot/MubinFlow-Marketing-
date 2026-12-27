// Every pass over clients goes through the one helper that keeps a bad
// record to its own client (marketingApart). A loop that does not is
// listed here with why; a new one fails until it does or is listed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const ROOTS = ['packages/host-prod/src', 'packages/marketing/src/marketing/'
  + 'services', 'packages/worker-service/src', 'packages/queue/src'];
const LOOP = /for \(const (client of |\w+ of [^)]*[Cc]lients\b)/;
const APART = new RegExp('\\b(apart|marketingApart|eachClient)\\(|'
  + '\\btry \\{|\\bawait at\\(client');

const HELD = {
  'packages/host-prod/src/worker.ts': 'only queues a unit per client',
  'packages/host-prod/src/service-host.ts': 'only queues a unit per client',
  'packages/host-prod/src/each-client.ts': 'the helper of its passes',
  'packages/marketing/src/marketing/services/worker-clients.ts':
    'a quota count: an unread client must not count as none',
  'packages/marketing/src/marketing/services/sync-quota.ts':
    'a quota count: an unread client must not count as none',
  'packages/marketing/src/marketing/services/queue-reading.ts':
    'a screen a person asked for, not a pass of the runner',
  'packages/marketing/src/marketing/services/hot-list.ts':
    'keeps its own list of the clients it could not read',
  'packages/worker-service/src/result-lessons-job.ts':
    'monthly learning over our own records: not yet one by one',
};

const loose = () => ROOTS.flatMap((root) => fs.readdirSync(root)
  .filter((f) => f.endsWith('.ts')).flatMap((f) => {
    const file = `${root}/${f}`;
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    return lines.some((l, i) => LOOP.test(l)
      && !APART.test(lines.slice(i, i + 4).join('\n'))) ? [file] : [];
  }));

test('no pass loops over clients outside the helper, unless listed', () => {
  assert.deepEqual(loose().sort(), Object.keys(HELD).sort());
});
