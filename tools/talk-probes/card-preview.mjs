// Runs the real card preview (card-preview): the fact reader refuses the
// picture, the writer makes it again, the reader confirms. Stand-ins.
import 'tsx';
import { counted } from './calls.mjs';
import { execFileSync } from 'node:child_process';
import { had } from '../lib/had-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInWriter } from '../lib/card-prompt-write.mjs';
import { previewCard } from '../lib/card-preview-run.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { PNG } from '../lib/preview-testkit.mjs';
import { handIn } from '../lib/card-preview-talk.mjs';
import { FORM } from '../lib/talk-say.mjs';
import { SAME, makes, seesNew, step, walking } from './plant.mjs';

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
// the picture as made again: another picture, not other bytes, since the
// reader is shown a smaller copy of it
const ANEW = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
  'color=red:s=64x64', '-frames:v', '1', '-f', 'image2pipe', '-vcodec',
  'png', '-']);
const printOf = (files) => (files ?? []).map((f) => Buffer.from(f.bytes)
  .toString('base64')).join();

/** `ok(n)`: whether reading n passes; `dies`: the remake fails;
 * `stands`: what the manager rules of the picture; `seen`: what the
 * reader finds wrong with the mark, a fault a ruling may lift. */
/** The picture each card's reader was first shown, by folder. */
const first = new Map();

async function run(ok, dies = false, stands = false, seen = [],
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-card-')),
  seat = counted) {
  for (const f of ['client-home.png', 'company-fleet.png', MARK]) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  let n = 0;
  let made = 0;
  // what the maker was told and has not yet handed in: both paid takes are
  // spent by then, so its new picture is handed in by hand, between runs
  const change = path.join(dir, 'owed');
  if (fs.existsSync(change)) fs.writeFileSync(handIn(dir, card), ANEW);
  // what the reader was shown first: it passes only another picture
  let before;
  const changed = (q) => {
    const now = printOf(q.files);
    before ??= first.get(dir) ?? now;
    first.set(dir, before);
    return walking() && now !== '' && now !== before;
  };
  const ask = async (q) => {
    if (q.agent === 'generation-specialist' && makes(q)) {
      fs.writeFileSync(change, makes(q));
    }
    // an honest writer names the change only where its ask holds the ruling
    if (q.prompting) {
      const out = standInWriter(q);
      const made = makes(q);
      return made ? { ...out, text: out.text.replace('"prompt":"',
        `"prompt":"${made.trim()}. `) } : out;
    }
    if (q.task.startsWith(TALK_FORM.rule)) {
      return { text: JSON.stringify({ stands, words: 'as seen' }) };
    }
    if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    // and the reader passes only the picture that carries it
    if (q.task.startsWith(FORM.confirm)) {
      if (changed(q)) return { text: '{"settled":true,"words":"it is moved"}' };
      return { text: '{"settled":false,"words":"it is still wrong"}' };
    }
    if (q.task.startsWith('The reader holds')) return { text: 'Noted.' };
    n += 1;
    return { costUsd: 0, text: JSON.stringify({ faults: [], ...same,
      logo: { differences: changed(q) ? [] : seen },
      lines: ok(n) ? [card.headline, card.lead] : ['wrong'] }) };
  };
  const image = async (q) => {
    made += 1;
    if (dies && made > 1) throw new Error('usage refused');
    return { png: seesNew(q) ? ANEW : PNG, costUsd: 0 };
  };
  const opts = { 'screens-dir': dir, 'brand-dir': dir };
  const row = await previewCard(card, { out: dir, opts, facts,
    order: { brand: { logo: { file: MARK } } } },
  { model: 'm', ask: seat(ask), image: seat(image) });
  const talk = JSON.parse(fs.readFileSync(
    path.join(dir, `talks-${card.id}.json`), 'utf8'))[0];
  return { row, talk };
}

/** A card beside the step, with its own seats that the plant does not
 * touch: a stop planted there would end the probe before its step. Its
 * folder, held row and all, goes with it. */
async function apart(ok, dies) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-card-'));
  const got = await run(ok, dies, false, [], dir, (fn) => fn);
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
    confirmed: good.talk,
    // the ruled talk as it is filed after the runs
    third: JSON.parse(fs.readFileSync(path.join(kept, `talks-${card.id}.json`),
      'utf8'))[0] ?? never.talk };
}
