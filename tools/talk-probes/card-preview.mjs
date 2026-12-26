// Runs the real card preview (card-preview): the fact reader refuses the
// picture, the writer makes it again, the reader confirms. Stand-ins.
import 'tsx';
import { counted } from './calls.mjs';
import { had } from '../lib/had-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInWriter } from '../lib/card-prompt-write.mjs';
import { previewCard } from '../lib/card-preview-run.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { PNG } from '../lib/preview-testkit.mjs';
import { FORM } from '../lib/talk-say.mjs';
import { SAME, step } from './plant.mjs';

const card = { id: 'c1', headline: 'One name. A system.', planId: 'p',
  lead: 'Choose your system.',
  firstScreen: 'Real company fleet and client home screens rise.',
  look: '#F4F6F8 on #10151C headline. Inter with IBM Plex Sans Arabic.',
  motion: 'Still.' };
const facts = { products: [], marks: [], actions: [], rivals: [],
  footer: [] };
const same = { logo: { differences: [] }, screens: ['client-home',
  'company-fleet'].map((id) => ({ id, differences: [] })) };
const MARK = 'mubinflow-wordmark-paper.svg';

/** `ok(n)`: whether reading n passes; `dies`: the remake fails;
 * `stands`: what the manager rules of the picture; `seen`: what the
 * reader finds wrong with the mark, a fault a ruling may lift. */
async function run(ok, dies = false, stands = false, seen = [],
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-card-'))) {
  for (const f of ['client-home.png', 'company-fleet.png', MARK]) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  let n = 0;
  let made = 0;
  const ask = async (q) => {
    if (q.prompting) return standInWriter(q);
    if (q.task.startsWith(TALK_FORM.rule)) {
      return { text: JSON.stringify({ stands, words: 'as seen' }) };
    }
    if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (q.task.startsWith(FORM.confirm)) {
      return { text: '{"settled":false,"words":"it is still wrong"}' };
    }
    if (q.task.startsWith('The reader holds')) return { text: 'Noted.' };
    n += 1;
    return { costUsd: 0, text: JSON.stringify({ faults: [], ...same,
      logo: { differences: seen },
      lines: ok(n) ? [card.headline, card.lead] : ['wrong'] }) };
  };
  const image = async () => {
    made += 1;
    if (dies && made > 1) throw new Error('usage refused');
    return { png: PNG, costUsd: 0 };
  };
  const opts = { 'screens-dir': dir, 'brand-dir': dir };
  const row = await previewCard(card, { out: dir, opts, facts,
    order: { brand: { logo: { file: MARK } } } },
  { model: 'm', ask: counted(ask), image: counted(image) });
  const talk = JSON.parse(fs.readFileSync(
    path.join(dir, `talks-${card.id}.json`), 'utf8'))[0];
  return { row, talk };
}

/** A card beside the step: its folder, held row and all, goes with it. */
async function apart(ok, dies) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-card-'));
  const got = await run(ok, dies, false, [], dir);
  fs.rmSync(dir, { recursive: true, force: true });
  return got;
}

export default async function probe() {
  const open = await apart(() => false, true);
  const good = await apart((n) => n > 1);
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-card-'));
  // both pictures carry a mark the reader faults and the manager lets
  // stand: only the talk can hold this card
  const never = await step(() => run(() => true, false, true,
    ['the mark is tilted'], kept),
    (r) => (r.row.outcome === 'held' ? r.row.reasons.join('; ') : ''), SAME);
  return { block: open.row.outcome === 'held' ? open.row.reasons : [],
    confirmed: good.talk, third: never.talk };
}
