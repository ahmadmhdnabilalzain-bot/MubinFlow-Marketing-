// "Acted" on a ruling is the maker's word; the new version still cannot
// leave before the one who refused has read it (LEDGER 4rd, 4er). The
// real approval run on the approval-return and second-read channels.
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';
import { agentsOf } from './lib/approval-gate.mjs';

const root = new URL('..', import.meta.url).pathname;
const base = { artifact: 'website-design', matrix: loadApprovals(root),
  agents: agentsOf(root), order: 'J1' };
const ORDER = 'Cut the second act.';

/** Three returns, a ruling against, the maker's "done" with new work.
 * `after(i)` answers every review asked once the maker has acted. */
function world(after, { onSecond = false } = {}) {
  let page = 1;
  let acted = false;
  let reviews = 0;
  const reads = [];
  const ask = async (i) => {
    if (i.kind === 'review' && acted) {
      reads.push(i);
      return after(i);
    }
    if (i.kind === 'review' && i.closing) {
      return { verdict: 'return', reasons: ['still thin'] };
    }
    if (i.kind === 'review') {
      reviews += 1;
      return { verdict: !onSecond && reviews > 3 ? 'approve' : 'return',
        reasons: ['the story is thin'] };
    }
    if (i.kind === 'rule') return { stands: false, words: ORDER };
    if (i.kind === 'have') return { confirmed: true, words: 'I have it.' };
    // the ruled ask holds the ruling, then the work it refused
    if (i.ruling && i.question.startsWith(ORDER)) {
      acted = true;
      return { confirmed: true, words: 'Cut.' };
    }
    return { words: 'Mended.' };
  };
  const opts = { ...base, talks: [], ask, work: () => page,
    rework: async () => { page += 1; },
    secondRead: async () => ({ road: 'another-road',
      words: 'Lead with it.' }) };
  return { opts, reads, acted: () => acted };
}

const run = (w) => approve(w.opts).catch((e) => ({ status: e.message }));

for (const [name, onSecond] of [['approval-return', false],
  ['second-read', true]]) {
  for (const [said, after] of [['throws', () => {
    throw new Error('the seat is away');
  }], ['returns it', () => ({ verdict: 'return', reasons: ['still thin'] })]]) {
    test(`${name}: acted, and the reader ${said}: it does not leave`,
      async () => {
        const w = world(after, { onSecond });
        const got = [];
        for (let n = 0; n < 4; n += 1) got.push((await run(w)).status);
        assert.ok(w.acted(), 'the maker never acted');
        assert.ok(!got.includes('signed-off'), got.join(', '));
        const channels = new Set(w.opts.talks.map((t) => t.channel));
        assert.ok(channels.has(name), [...channels].join());
      });
  }
}
