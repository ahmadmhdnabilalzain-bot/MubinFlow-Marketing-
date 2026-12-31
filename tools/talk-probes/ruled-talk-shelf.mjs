// A ruled judges' talk: the live seats of lib/talk-shelf.mjs on its shelf.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeSeats, talkShelf } from '../lib/talk-shelf.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { pointedText } from '../lib/points-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, seesNew, step, walking } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { holdRuled } from '../lib/floor-hold.mjs';
import { due } from '../lib/talk-due.mjs';
import { floor } from './shelf.mjs';

export default async function probe() {
  const { marketingTalkJudged } = await import(
    '../../packages/engine/src/marketing/talk-verdict.ts');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
  const dir = path.join(root, 'INT-x');
  fs.mkdirSync(path.join(dir, 'verdicts'), { recursive: true });
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"INT-x"}');
  // the verdict file the floor tools write, beside its talk
  const out = path.join(dir, 'verdicts', 'verdict.json');
  fs.writeFileSync(out, JSON.stringify({ talk: { id: 'f1' },
    orderFile: order, jobNumber: 'INT-x' }));
  const shelf = talkShelf(path.dirname(out));
  // the piece the maker hands in next: changed only where told the ruling
  let piece = 'the piece';
  const ask = counted(async (role, task) => {
    if (task.includes('"takes"')) {
      piece += makes(task);
      return '{"takes":true,"words":"I cut it."}';
    }
    return pointedText(task.includes('"confirmed"') ? had('I have it.')
      : ruled('Cut the second panel.'));
  });
  const seats = judgeSeats({ job: 'INT-x', ask });
  floor.seats = seats;
  const about = { out, root, job: 'INT-x', kind: 'page', subject: 'home' };
  let third;
  let runs = 0;
  /** The talk's own next asking, where one is waited for. */
  const nextAt = () => {
    const t = shelf.get('f1');
    let at = Math.max(Date.now(),
      ...(t?.turns ?? []).map((x) => Date.parse(x.at) || 0));
    for (let n = 0; t && n < 3000 && !due(t, new Date(at).toISOString(),
      true); n += 1) at += 60_000;
    return new Date(at + 60_000).toISOString();
  };
  // one clock with the release: each verdict later than the one before
  const at = () => new Date(Date.now() + 11 * 60_000 * runs++)
    .toISOString();
  // `passed`: the judge reads the ruled work and has no fault left; a
  // repeated no would be a new matter, not the held one
  const judge = async (n, passed, handed) => {
    const talk = await marketingTalkJudged(shelf, { id: 'f1',
      client: 'c', channel: 'floor-judge', opener: 'creative-director',
      answerer: 'web-developer', at: passed ? nextAt() : at(),
      open: passed ? null : 'Still crowded.',
      words: passed ? 'Clear now.' : 'Still crowded.',
      mended: n > 1 && !passed ? 'I moved it.' : undefined,
      ...(handed && { event: 'A new piece was handed in.' }) }, seats);
    // as every floor tool does with its judged talk
    await holdRuled(about, talk, seats);
    // what the two seats said is on the shelf, not on the talk judged
    return shelf.get('f1') ?? talk;
  };
  // the rounds run inside the step: a run stopped in one is run again
  await step(async () => {
    for (let n = 1; n <= 4; n += 1) third = await judge(n);
    return third;
  }, (t) => talkProblems([t]).join('; '), () => judge(4, true));
  // the maker hands its piece to the next judgement (floor-hold.mjs):
  // the judge passes only one that carries the change
  if (walking()) return { third: await judge(6, seesNew(piece), true) };
  return { third };
}
