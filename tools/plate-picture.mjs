// The engraved plate of an opening: the prompt seat, shown the picked
// concept card-b-1, writes the prompt; Nano Banana 3 makes one straight-on
// picture with that concept as reference; the creative director's seat
// judges it beside the concept. It stops at the first yes. Three tries
// and 1.50 USD in all, judging included, checked before each paid call.
// Live run:
//   node --import tsx tools/plate-picture.mjs <order.json> <out>
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TRIES = 3;
const BUDGET_USD = 1.5;
const SEAT = 'You are the generation specialist of a UAE marketing agency. '
  + 'You answer with one image prompt and nothing else.';
export const TASK = 'The reference picture is a page with three metal '
  + 'panels. Look at the right panel\'s plate and write the prompt for ONE '
  + 'picture of that plate alone, matching it: seen straight on, filling '
  + 'the frame edge to edge; an architect\'s site plan CUT INTO satin '
  + 'mid-grey warm graphite metal, not drawn on it: few, bolder lines with '
  + 'real depth, one edge of each cut catching the light; one main '
  + 'building, one lower building, road curves, dimension lines round '
  + 'them; the same even light from the upper left. No frame, no '
  + 'perspective, no shadow border, no words, no letters, no numbers, no '
  + 'logos, nothing that looks machine made.';
const CONCEPT = 'docs/card-preview/card-b-1/preview.png';
const JUDGE = 'You are the creative director of a UAE marketing agency. '
  + 'The first picture is the concept the owner picked; the second is a '
  + 'plate made for its right panel. Judge: is it engraved in metal, with '
  + 'the same weight of line and the same light, and nothing machine made? '
  + 'Answer one line: "PASS: why" only if all hold, else "FAIL: why".';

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
  ? JSON.parse(fs.readFileSync(madeFile(out), 'utf8'))
  : { tries: [], calls: [] });
const write = (out, made) => fs.writeFileSync(madeFile(out),
  `${JSON.stringify(made, null, 1)}\n`);
const spent = (made) => made.calls.reduce((n, c) => n + c.costUsd, 0);

function allowed(order, made) {
  const go = order.spend?.pictures;
  if (go?.model !== 'nano_banana_3' || go.order !== order.orderId) {
    throw new Error('the order holds no picture go for Nano Banana 3');
  }
  if (made.tries.length >= TRIES) throw new Error('three tries are used');
}

/** One paid call: refused if its estimate could pass the budget, and
 * filed with its cost (the estimate when none is reported). */
async function paid({ out, made, estimate }, kind, args) {
  const likely = estimate(kind, args);
  if (spent(made) + likely > BUDGET_USD) {
    throw new Error(`USD ${spent(made).toFixed(2)} spent and the ${kind} `
      + `call may cost ${likely.toFixed(2)}: over 1.5, not made`);
  }
  const got = await args.call();
  made.calls.push({ kind, estimateUsd: likely,
    costUsd: got.costUsd ?? likely });
  write(out, made);
  return got;
}

async function oneTry(run, { ref, refFile }, d) {
  const { out, made } = run;
  const n = made.tries.length + 1;
  const last = made.tries.at(-1)?.verdict;
  const ask = { system: SEAT, files: [refFile],
    task: last ? `${TASK} The last try was refused: ${last}` : TASK };
  const prompt = (await paid(run, 'writer',
    { ...ask, call: () => d.ask(ask) })).text;
  const image = { prompt, refs: [{ label: 'picked picture', bytes: ref }] };
  const got = await paid(run, 'image',
    { ...image, call: () => d.image(image) });
  const file = `plate-${n}.png`;
  fs.writeFileSync(path.join(out, file), got.png);
  made.tries.push({ file, model: 'google/nano-banana-3/edit', prompt,
    sha256: crypto.createHash('sha256').update(got.png).digest('hex') });
  write(out, made);
  const judge = { system: JUDGE, files: [refFile, path.join(out, file)],
    task: 'Judge the second picture beside the first.' };
  const verdict = (await paid(run, 'judge',
    { ...judge, call: () => d.judge(judge) })).text;
  made.tries.at(-1).verdict = verdict;
  write(out, made);
  return verdict.startsWith('PASS');
}

export async function platePicture({ order, out, ref, refFile }, d) {
  const made = read(out);
  allowed(order, made);
  fs.mkdirSync(out, { recursive: true });
  const run = { out, made, estimate: d.estimate };
  let passed = false;
  while (!passed && made.tries.length < TRIES) {
    passed = await oneTry(run, { ref, refFile }, d);
  }
  return { try: made.tries.length, passed, spentUsd: spent(made) };
}

/** A 2K picture with one reference, at the price table's rows, held high. */
const IMAGE_USD = 0.1;
/** The door adds its rules and the seat's knowledge to the text: counted
 * as this many characters more (measured rules: 43,342). */
const DOOR_CHARS = 'x'.repeat(60_000);

async function live([orderFile, out]) {
  const { withUsage } = await import('./lib/usage.mjs');
  const { claudeAsk, aliasOf } = await import('./lib/claude-ask.mjs');
  const { makeImage } = await import('./lib/preview-image.mjs');
  const { writerModel } = await import('./lib/card-prompt-write.mjs');
  const { estimateSeatUsd } = await import('./lib/seat-cost.mjs');
  const order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  const root = process.env.MF_JOBS_ROOT;
  if (!root) throw new Error('MF_JOBS_ROOT: the spend line needs a home');
  const refFile = conceptRef(path.resolve(orderFile));
  const ctx = { job: 'INT-walk-in-plate', step: 'plate-picture',
    service: 'website', order: order.orderId, root, spend: order.spend };
  // the sector bar reads the order file of the call
  process.env.MF_ORDER_FILE = path.resolve(orderFile);
  const seat = (role) => (a) => withUsage({ ...ctx, role }, () =>
    claudeAsk({ ...a, model: writerModel(), files: a.files.map((f) =>
      ({ name: path.basename(f), bytes: fs.readFileSync(f) })) }));
  const estimate = (kind, a) => (kind === 'image' ? IMAGE_USD
    : estimateSeatUsd(aliasOf(writerModel()), a.system + DOOR_CHARS,
      a.task, a.files.length));
  const got = await withUsage({ ...ctx, role: 'generation-specialist' },
    () => platePicture({ order, out, ref: fs.readFileSync(refFile),
      refFile }, { estimate, ask: seat('generation-specialist'),
      judge: seat('creative-director'), image: (a) => makeImage(a) }));
  console.log(JSON.stringify(got));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await live(process.argv.slice(2));
}
