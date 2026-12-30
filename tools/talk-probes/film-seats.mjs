// Runs the real film script talk (settleScript): the creative director
// reads as the buyer, the copywriter mends.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scriptHolds, settleScript } from '../lib/social-film-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { step, makes, seesNew, walkingRuled, PASSED }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  positioning: { buyer: { say: 'A cafe owner in Sharjah' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves by six' }] },
  facts: { offers: [{ source: 'their site',
    say: 'Loaves are delivered by 6 each morning. Order a tasting box' }] } };
const shot = (more) => ({ seconds: 3, motif: true, still: 's', words: '',
  happens: 'Bread comes out', heard: 'An oven door', text: '', screen: '',
  action: 'bread', hour: '6', place: 'a cafe', sound: 'oven', ...more });
const SCRIPT = { caption: 'Bread by 6.', motif: 'an empty tray',
  person: { who: 'a cafe owner', sex: 'man', age: 45 },
  shots: [shot(), shot(), shot(), shot(), shot({ motif: false }),
    shot({ motif: false }), shot({ motif: false, seconds: 4,
      text: 'At 6. Kestrel Bakery. Order a tasting' })] };
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });

// recorded stand-ins of the seats: the buyer's reading, one line for a
// ruling; `lost` fails the second reading, as a run that dies would
const run = ({ content, lost }, got = { script: SCRIPT, base: '',
  reading: reading(false) }, file = path.join(
  fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), 'script.json')) => {
  let reads = 0;
  const ask = async (c) => {
    if (c.task.includes('you have this ruling')) {
      return { text: had('I have the ruling.') };
    }
    // under the walk: the director takes only a script with the change
    if (walkingRuled() && c.task.includes('Confirm or not')) {
      return { text: seesNew(c.task) ? PASSED
        : '{"settled":false,"words":"Not in the script."}' };
    }
    // the director is asked every reading, in its own words
    if (c.task.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"I shoot it as written."}' };
    }
    if (c.task.includes('did not agree')) {
      return { text: ruled('Keep the last line as it is.') };
    }
    if (c.task.includes('Confirm or not')) {
      return { text: JSON.stringify({ settled: content,
        words: 'My reading of this script stands as given.' }) };
    }
    if (!c.task.startsWith('You are the buyer')) {
      return { text: 'Keep the last line as it is.' };
    }
    reads += 1;
    if (lost && reads === 1) throw new Error('the reading run failed');
    return { text: JSON.stringify(reading(content)) };
  };
  // under the walk: the script carries the change only where the writer was
  // told the ruling
  const write = async (task) => JSON.stringify(walkingRuled()
    ? { ...SCRIPT, caption: `${SCRIPT.caption}${makes(task)}` } : SCRIPT);
  // the board's own call: it names the script's file
  return { got, done: settleScript({ ask: counted(ask),
    write: counted(write), brief: BRIEF, got, file }),
  again: () => run({ content, lost }, got, file).done };
};

export default async function probe() {
  const cut = run({ content: true, lost: true });
  await assert.rejects(cut.done, /reading run failed/);
  const block = scriptHolds(cut.got);
  const good = run({ content: true });
  await good.done;
  assert.deepEqual(scriptHolds(good.got), []);
  const never = run({ content: false });
  // the flow makes its own list: it is put on disk once it stands
  await step(() => never.done, () => {
    onDisk(never.got.talks);
    return scriptHolds(never.got).join('; ');
  },
    never.again);
  return { block, confirmed: good.got.talks[0], third: never.got.talks[0] };
}
