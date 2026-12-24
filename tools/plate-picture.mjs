// The engraved plate of an opening: the prompt seat writes it, Nano
// Banana 3 makes one straight-on picture of it with the picked concept
// card-b-1 as reference, and the creative director's seat judges it
// beside that concept. Metered on the order; three tries and 1.50 USD
// at most. Live run:
//   node --import tsx tools/plate-picture.mjs <order.json> <out>
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TRIES = 3;
const BUDGET_USD = 1.5;
/** More than one 2K picture costs: a try needs this much left. */
const ONE_USD = 0.1;
const SEAT = 'You are the generation specialist of a UAE marketing agency. You '
  + 'answer with one image prompt and nothing else.';
export const TASK = 'The reference picture is a page with three metal '
  + 'panels. Write the prompt for ONE picture of the right panel\'s plate '
  + 'alone, seen straight on and filling the whole frame edge to edge: '
  + 'satin mid-grey warm graphite metal, evenly lit from the upper left, '
  + 'finely engraved with an architect\'s site plan in hundreds of crisp '
  + 'hairlines: two buildings with hatching and room walls, roads, '
  + 'planting, contour lines, hairline dimension chains with tick marks, '
  + 'empty title blocks low right and top right. No frame, no perspective, '
  + 'no shadow border, no words, no letters, no numbers, no logos.';

const CONCEPT = 'docs/card-preview/card-b-1/preview.png';
const JUDGE = 'You are the creative director of a UAE marketing agency. '
  + 'The first picture is the concept the owner picked; the second is a '
  + 'plate made for its right panel. Answer one line: "PASS: why" only '
  + 'if it could be that panel\'s plate (same satin warm graphite, same '
  + 'hairline drawing and light, no words or numbers), else "FAIL: why".';

/** The picked concept itself, beside the order's file. */
export function conceptRef(orderFile) {
  const file = path.join(path.dirname(orderFile), CONCEPT);
  if (!fs.existsSync(file)) {
    throw new Error(`the picked concept card-b-1 is not at ${file}`);
  }
  return file;
}

const madeFile = (out) => path.join(out, 'made.json');
const read = (out) => (fs.existsSync(madeFile(out))
  ? JSON.parse(fs.readFileSync(madeFile(out), 'utf8')) : { tries: [] });

function allowed(order, made) {
  const go = order.spend?.pictures;
  if (go?.model !== 'nano_banana_3' || go.order !== order.orderId) {
    throw new Error('the order holds no picture go for Nano Banana 3');
  }
  if (made.tries.length >= TRIES) throw new Error('three tries are used');
  const spent = made.tries.reduce((n, t) => n + t.costUsd, 0);
  if (spent + ONE_USD > BUDGET_USD) {
    throw new Error(`USD ${spent} spent of ${BUDGET_USD}: no further try`);
  }
}

export async function platePicture({ order, out, ref, refFile }, d) {
  const made = read(out);
  allowed(order, made);
  const prompt = await d.ask({ system: SEAT, task: TASK });
  const got = await d.image({ prompt,
    refs: [{ label: 'picked picture', bytes: ref }] });
  const n = made.tries.length + 1;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, `plate-${n}.png`), got.png);
  made.tries.push({ file: `plate-${n}.png`, costUsd: got.costUsd,
    model: 'google/nano-banana-3/edit', prompt,
    sha256: crypto.createHash('sha256').update(got.png).digest('hex') });
  const file = () => fs.writeFileSync(madeFile(out),
    `${JSON.stringify(made, null, 1)}\n`);
  file(); // the money is on file before the judge is asked
  const verdict = await d.judge({ system: JUDGE,
    task: 'Judge the second picture beside the first.',
    files: [refFile, path.join(out, `plate-${n}.png`)] });
  made.tries.at(-1).verdict = verdict;
  file();
  return { try: n, costUsd: got.costUsd,
    passed: verdict.startsWith('PASS') };
}

async function live([orderFile, out]) {
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk } = await import('./lib/claude-ask.mjs');
  const { makeImage } = await import('./lib/preview-image.mjs');
  const { writerModel } = await import('./lib/card-prompt-write.mjs');
  const order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  const root = process.env.MF_JOBS_ROOT;
  if (!root) throw new Error('MF_JOBS_ROOT: the spend line needs a home');
  const refFile = conceptRef(path.resolve(orderFile));
  const ctx = { job: 'INT-walk-in-plate', step: 'plate-picture',
    service: 'website', order: order.orderId, root, spend: order.spend };
  // the sector bar reads the order file of the call
  process.env.MF_ORDER_FILE = path.resolve(orderFile);
  const seat = (role) => async (a) => {
    const r = await withUsage({ ...ctx, role }, () => claudeAsk({ ...a,
      model: writerModel() }));
    return typeof r === 'string' ? r : r.text;
  };
  const got = await withUsage({ ...ctx, role: 'generation-specialist' },
    () => platePicture({ order, out, ref: fs.readFileSync(refFile),
      refFile }, { ask: seat('generation-specialist'),
      judge: seat('creative-director'), image: (a) => makeImage(a) }));
  console.log(JSON.stringify(got));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await live(process.argv.slice(2));
}
