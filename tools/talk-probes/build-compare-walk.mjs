// The walk to `acted` of the build-compare channel: the real build-match
// step and the real website-build maker. The maker writes the change only
// where told the ruling; the comparing seat passes only a page whose own
// picture carries it. WALK_JUDGE=no: it passes nothing.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config, stepAsk } from '../lib/gen-loop-testkit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';
import { onFile, shown } from '../lib/words-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, seesNew } from './plant.mjs';

// these reach TypeScript: loaded after tsx has registered
const { buildMatchStep } = await import('../lib/build-match-step.mjs');
const { fileSha } = await import('../lib/build-folder.mjs');
const { buildMaker } = await import('../lib/website-build-maker.mjs');

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const html = (h) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + `<title>Bread</title></head><body><h1>${h}</h1><p>x</p></body></html>`;
const concept = { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-match-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), html('Bread'));
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', spend: null,
    picks: [{ concept: 'c1' }],
    records: [{ artifact: 'website-concept', files: ['c.json'] },
      { artifact: 'website-build', buildDir: 'build', finished: 'a' },
      onFile(dir, 'c1')],
    keptPreviews: [{ concept: 'c1', image: picture,
      sha256: fileSha(picture) }] }));
  return { dir, file };
}

/** A picture of a page is the word SHOT and the page's own source. */
const shot = (from, to) => put(to,
  `SHOT ${fs.readFileSync(path.join(from, 'index.html'), 'utf8')}`);
const textOf = (f) => String(f.bytes ?? (f.path && fs.existsSync(f.path)
  ? fs.readFileSync(f.path) : ''));

/** The comparing seat. */
const seat = async (q) => {
  const say = (text) => ({ model: modelOfAgent('creative-director'),
    costUsd: 0, text });
  if (q.task.includes('Having seen the changed build')) return say('');
  if (q.task.includes('"stands"')) {
    return say(ruled('The page stays held.', false));
  }
  if (q.task.includes('you have this ruling')) return say(had('I have it.'));
  if (q.task.includes('"settled"')) {
    return say('{"settled":false,"words":"The headline differs."}');
  }
  const seen = (q.files ?? []).map(textOf);
  return say(JSON.stringify({ verdict: seesNew(seen)
    && process.env.WALK_JUDGE !== 'no' ? 'match' : 'differs',
  note: 'the headline differs' }));
};

const builder = stepAsk(async (r) => ({ costUsd: 0, model: r.model,
  text: html(`Bread${makes(r.task)}`) }));

/** The page as the builder wrote it, not as the helper renews a reply,
 * which the page gate refuses; the plant still hears the ask. */
const asWritten = (heard) => async (r) => {
  await heard(r);
  return builder(r);
};

export default async function probe(told, SAME) {
  const w = site();
  const maker = buildMaker({ live: true, ask: asWritten(counted(builder)),
    read: () => ({ body: { landingConcepts: [concept] } }),
    loop: config(false), jobsRoot: w.dir,
    harden: false, clip: async () => [], qa: async () => [],
    look: async ({ text }) => [{ name: 'page.png',
      bytes: Buffer.from(`SHOT ${text}`) }] });
  await maker({ step: 'website-build', order: read(w.file), file: w.file,
    jobNumber: 'J1' });
  const flow = { main: async ([, file, rec]) => {
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
  } };
  const run = () => buildMatchStep({ file: w.file, jobNumber: 'J1', maker,
    flow, deps: { ask: counted(seat), seen: shown,
      capture: shot, jobsRoot: w.dir,
      loop: config(false) } });
  await told(run, (r) => (r.ok ? '' : r.message), SAME);
  return { block: [], confirmed: undefined,
    third: read(w.file).talks.find((t) => t.ruler) };
}
