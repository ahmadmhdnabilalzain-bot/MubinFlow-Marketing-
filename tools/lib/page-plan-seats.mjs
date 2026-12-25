// The real seats of the page plan: Claude through the metered gateway,
// each on a design-family step, so the door gives it the clean pool's
// pages. And the maker, Nano Banana 3, used only after a yes (5cv).
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { seatAsk, writeForMaker } from './prompt-write.mjs';
import { fileRecord } from './prompt-record.mjs';
import { chooseViews, SEATS } from './screen-choice.mjs';
import { jobDir, USAGE_FILE, withUsage } from './usage.mjs';

export const MAKER = 'google/nano-banana-3';
const ROLES = { director: 'creative-director', copy: 'copywriter' };
const STEPS = { director: 'website-visuals', copy: 'website-design',
  write: 'website-visuals' };
const root = () => process.env.MF_JOBS_ROOT;
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const models = () => json(new URL('../../org/runtime.json',
  import.meta.url)).models;
const SYSTEM = 'You work at a UAE agency. Answer JSON only.';

const metered = (order, job, step, role, fn) => withUsage({ job, step,
  role, service: 'website', root: root(), spend: order.spend }, fn);

export function liveSeats(order, job) {
  const ask = ({ seat, task }) => metered(order, job, STEPS[seat],
    ROLES[seat], () => claudeAsk({ model: models()[ROLES[seat]],
      system: SYSTEM, task, step: 'draft' }));
  const write = ({ brief }) => metered(order, job, STEPS.write,
    'generation-specialist', () => writeForMaker({ maker: MAKER, brief,
      ask: seatAsk }));
  const choose = ({ item, screens }) => chooseViews({ name: item.id,
    does: `is shown on this page to prove: ${item.proves}`,
    screens: screens.map((s) => ({ ...s,
      bytes: fs.readFileSync(s.file) })) }, {
    ask: ({ seat, task, files }) => metered(order, job, 'screen-choice',
      SEATS[seat], () => claudeAsk({ model: models()[SEATS[seat]],
        system: SYSTEM, task, files,
        step: seat === 'check' ? 'review' : 'screen-choice' })),
  });
  return { ask, write, choose };
}

/** The run's own usage lines, one row a call, for the record. */
export function seatRows(job, dir = job && jobDir(root(), job)) {
  const file = dir && path.join(dir, USAGE_FILE);
  if (!file || !fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)
    .map((l) => JSON.parse(l)).filter((l) => l.outcome === 'ok')
    .map((l) => ({ seat: l.role, step: l.step, model: l.model, at: l.at,
      costUsd: l.costUsd, opened: (l.pool?.guides?.opened ?? [])
        .map((o) => o.file) }));
}

/** Sends exactly the agreed prompt to Nano Banana 3; the picture's path. */
export function liveMake(order, job, out) {
  return async (item) => {
    const m = await import('../../packages/media-gen/src/index.ts');
    const op = m.planFalEndpoint(MAKER, { prompt: item.prompt,
      aspect_ratio: item.aspect, resolution: '2K', output_format: 'png' });
    if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
    fileRecord(item.record);
    const { contextOf } = await import('./preview-image.mjs');
    const got = await metered(order, job, 'website-visuals',
      'generation-specialist', async () => m.runFalOp(
        await contextOf({}, { refusal: null }), op));
    if (got.ok === false) throw new Error(`${item.id}: ${got.message}`);
    fs.mkdirSync(out, { recursive: true });
    const file = path.join(out, `${item.id}.png`);
    fs.writeFileSync(file, got.files[0]);
    return file;
  };
}
