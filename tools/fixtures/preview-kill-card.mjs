// The card preview's run for preview-kill-run.mjs. Stories: `pass`, the
// reader finds nothing; `refused`, a headline is missing on every
// picture; `silent-talk`, so, and every talk seat says nothing; `lost`,
// the second picture is paid for and never arrives; `lost-first`, the
// first one; `throws`, `empty`, `odd`, every talk seat so; `no-picture`,
// no paid picture ever arrives.
import fs from 'node:fs';
import path from 'node:path';
import { doorOf } from './preview-kill-door.mjs';
import { previewCard } from '../lib/card-preview-run.mjs';
import { standInWriter } from '../lib/card-prompt-write.mjs';
import { FORM } from '../lib/talk-say.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { had } from '../lib/had-testkit.mjs';
import { PNG } from '../lib/preview-testkit.mjs';

export const card = { id: 'c1', headline: 'One name. A system.',
  lead: 'Choose your system.', planId: 'call-1',
  firstScreen: 'Real company fleet and client home screens rise.',
  look: '#F4F6F8 on #10151C headline.', motion: 'Still.' };
const facts = { products: ['A - One'], marks: ['Live'],
  actions: ['Book a demo'], rivals: [], footer: [] };
const good = [card.headline, card.lead, 'A - One', 'Book a demo', 'Live'];

export default async function run(dir, asked, called) {
  const real = asked.startsWith('door-') && doorOf(dir);
  const story = asked.replace('door-', '');
  const out = path.join(dir, 'out');
  const files = path.join(dir, 'files');
  fs.mkdirSync(files, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    const at = path.join(files, f);
    if (!fs.existsSync(at)) fs.writeFileSync(at, PNG);
  }
  const lines = story === 'pass' ? good : good.slice(1);
  const reading = { faults: [], logo: { differences: [] }, lines,
    screens: ['client-home', 'company-fleet'].map((id) => ({ id,
      differences: [] })) };
  const log = path.join(dir, 'calls.log');
  const seen = () => (fs.existsSync(log) ? fs.readFileSync(log, 'utf8')
    .split('\n').filter((l) => l === 'image').length : 0);
  const d = { model: 'm',
    image: async (a) => {
      if (real) return real(a);
      called('image', a.work);
      await new Promise((r) => setTimeout(r,
        Number(process.env.SLOW_MS ?? 0)));
      if (story === 'no-picture') throw new Error('request timed out');
      if (story.startsWith('lost') && seen() === (story === 'lost' ? 2 : 1)) {
        throw new Error('request timed out');
      }
      return { png: PNG, costUsd: 0.1 };
    },
    ask: async (q) => {
      if (q.prompting) {
        called('writer');
        return standInWriter(q);
      }
      if (q.channel === 'picture-judge') {
        called('judge');
        return { text: JSON.stringify(reading), costUsd: 0.01 };
      }
      called('talk');
      if (story === 'silent-talk') return { text: '' };
      if (story === 'throws') throw new Error('the seat failed');
      if (story === 'empty') return { text: '  ' };
      if (story === 'odd') return { text: 'Hmm, {not json' };
      if (q.task.startsWith(TALK_FORM.rule)) {
        return { text: '{"stands":false,"words":"decided"}' };
      }
      if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
      if (q.task.startsWith(FORM.confirm)) {
        return { text: '{"settled":false,"words":"it is still wrong"}' };
      }
      return { text: 'The lettering has to change.' };
    } };
  const opts = { 'screens-dir': files, 'brand-dir': files };
  return previewCard(card, { out, order: { brand: { logo: {
    file: 'mubinflow-wordmark-paper.svg' } } }, opts, facts }, d);
}
