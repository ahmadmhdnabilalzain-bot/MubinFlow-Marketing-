import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approve } from './lib/approval-run.mjs';
import { finishTalks } from './lib/approval-talks.mjs';
import { talkRules } from './lib/talks.mjs';
import { loadApprovals, seatFor } from './lib/approvals.mjs';
import { agentsOf } from './lib/approval-gate.mjs';

const AT = '2026-12-25T00:00:00.000Z';
const ROOT = new URL('../', import.meta.url).pathname;
const opened = async (i) => (await talkRules()).marketingTalkOpen(
  { client: 'us', question: 'Which date?', ...i }, AT);

test('the asker is shown the answer it is asked to confirm', async () => {
  const talks = [
    await opened({ id: 'approval-return:copy-deliverable:1',
      channel: 'approval-return', opener: 'creative-director',
      to: 'copywriter', answered: 'Made again.' }),
    await opened({ id: 'approval-consult:copy-deliverable:2',
      channel: 'approval-consult', opener: 'creative-director',
      to: 'marketing-strategist', answered: 'The second of May.' })];
  const shown = [];
  await finishTalks({ talks, artifact: 'copy-deliverable', records: [],
    now: () => AT, open: (id) => talks.find((t) => t.id === id),
    ask: async (i) => {
      shown.push(JSON.stringify(i));
      return { verdict: 'approve', reasons: ['Fine.'] };
    } });
  assert.ok(shown.some((s) => s.includes('The second of May.')),
    'no call showed the asker the colleague\'s answer');
});

test('4rd: a handed-up matter taken up is answered by the seat above',
  async () => {
    const matrix = loadApprovals(ROOT);
    const seat = seatFor(matrix, 'copy-deliverable');
    const talks = [await opened({ id:
      'approval-consult:copy-deliverable:up:1', channel: 'approval-consult',
      opener: seat, to: 'managing-director' })];
    await approve({ artifact: 'copy-deliverable', matrix, talks,
      agents: agentsOf(ROOT), now: () => AT,
      ask: async (i) => {
        if (i.kind === 'answer') return { words: 'Use the second of May.' };
        if (i.kind === 'confirm') return { settled: true, words: 'Taken.' };
        return { verdict: 'approve', reasons: ['May reads right.'] };
      } });
    const answer = talks[0].turns.find((x) => x.kind === 'answer');
    assert.equal(answer.text, 'Use the second of May.');
  });

test('4rd: a consult never lands in a talk handed to another seat',
  async () => {
  const matrix = loadApprovals(ROOT);
  const seat = seatFor(matrix, 'copy-deliverable');
  const [matter] = Object.values(matrix.matters)
    .filter((m) => m.artifacts.includes('copy-deliverable'));
  const colleague = matter.consult.find((c) => c !== seat);
  const talks = [await opened({ id: 'approval-consult:copy-deliverable:up:1',
    channel: 'approval-consult', opener: seat, to: 'managing-director' })];
  let reviews = 0;
  await approve({ artifact: 'copy-deliverable', matrix, talks,
    agents: agentsOf(ROOT), now: () => AT, ask: async (i) => {
      if (i.kind === 'consult') return { stance: 'approve',
        reasons: ['Colleague: May suits.'] };
      if (i.kind === 'answer') return { words: 'Senior: use May.' };
      if (i.kind === 'confirm') return { settled: true, words: 'Taken.' };
      reviews += 1;
      return reviews === 1 ? { verdict: 'consult', reasons: ['It reads well.'],
        consult: { seat: colleague, question: 'Which month?' } }
        : { verdict: 'approve', reasons: ['May reads right.'] };
    } });
  const up = talks.find((t) => t.id.includes(':up:'));
  assert.ok(!up.turns.some((x) => x.text.includes('Colleague')));
  assert.ok(talks.some((t) => t.to === colleague
    && t.state === 'confirmed'), 'the consult had no talk of its own');
});
