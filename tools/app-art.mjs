// Sample pictures for the client app's demo screens (LEDGER 4nt):
// our own pictures from Nano Banana 3 through the metered gateway
// (job INT-app-art, a runaway guard only). Files go to
// lab/w-app-visual-2/art/NN.jpg. Needs ffmpeg.
//   node --import tsx tools/app-art.mjs [--redo] [--ui | --home]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const OUT = path.join(root, 'lab/w-app-visual-2/art');
const RELAY = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/interactions';
const TAIL = ' Square 1:1 food photograph, natural window light, no text, '
  + 'no letters, no logos, no people, no watermark.';
export const SUBJECTS = [
  'A fresh sourdough loaf, scored crust, on a wooden counter at dawn, '
  + 'flour dust, a blue ceramic cup of coffee beside it.',
  'A blue ceramic cup of coffee on a bakery counter next to a croissant, '
  + 'morning light.',
  'A tray of warm date and cardamom pastries on baking paper, steam, '
  + 'soft golden light.',
  'A small celebration cake with pistachio and rose petals on a pale '
  + 'plate, marble counter.',
];

const nameOf = (set, i) => set.names ? set.names[i]
  : String(i + 1).padStart(2, '0');

async function make(i, withUsage, gatedFetch, nb3Body, nb3Images,
  set = FOOD) {
  const OUT = set.out;
  const body = nb3Body({ prompt: set.subjects[i] + set.tail, refs: [],
    ratio: set.ratios?.[i] ?? '1:1', tier: set.tier ?? '1K',
    thinking: 'minimal' });
  const r = await withUsage({ job: 'INT-app-art', step: 'app-art',
    role: 'media-generation' }, () => gatedFetch(RELAY, { method: 'POST',
    headers: { 'content-type': 'application/json',
      'x-goog-api-key': 'proxy-injected' },
    body: JSON.stringify(body) }));
  if (!r.ok) throw new Error(`art ${i + 1}: ${r.status} `
    + `${(await r.text()).slice(0, 200)}`);
  const img = nb3Images(await r.json())[0];
  if (!img) throw new Error(`art ${i + 1}: no picture came back`);
  const raw = path.join(OUT, `${i + 1}.raw`);
  fs.writeFileSync(raw, Buffer.from(img.bytes));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf',
    `scale=${set.width ?? 640}:-2`, '-q:v', '4', path.join(OUT,
      `${nameOf(set, i)}.jpg`)], { stdio: 'inherit' });
  fs.rmSync(raw);
  if (set.business) tag(set, i);
}

/** Each home picture carries the business it was made for and the
 * subject it shows (LEDGER 4og): tags.json beside the pictures. */
function tag(set, i) {
  const f = path.join(set.out, 'tags.json');
  const all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
    : {};
  const wrap = (t) => t.match(/.{1,66}(\s|$)/g).map((x) => x.trim());
  all[`${nameOf(set, i)}.jpg`] = { business: set.business,
    subject: wrap(set.subjects[i]), brief: wrap(set.brief) };
  fs.writeFileSync(f, JSON.stringify(all, null, 2) + '\n');
}

/** The app's own interface pictures (home hero when nothing waits,
 * empty states): apps/web/src/app/art. `--ui` makes these. */
export const UI = { out: path.join(root, 'apps/web/src/app/art'),
  names: ['glass', 'tray', 'ribbon', 'ledger', 'columns', 'orbit',
    'horizon', 'steps', 'lantern'],
  tail: ' Wide 4:3 image, cool ink-black and pale grey-blue palette with '
    + 'one thin warm yellow edge light, no text, no letters, no logos, '
    + 'no people, no purple, no teal, no watermark.',
  subjects: [
    'Stacked panes of dark frosted glass on a near-black blue-grey '
    + 'ground, soft depth, one thin warm yellow edge light on a pane.',
    'A frosted glass tray with raised pale grey cards on a light '
    + 'grey-blue ground, calm hierarchy by layers, soft shadows.',
    'A looping dark metal ribbon with faint light trails on a near-black '
    + 'blue-grey ground, one warm yellow glint.',
    'A neat stack of dark ink-blue cards fanned like ledger pages, thin '
    + 'warm yellow lines on their edges, near-black blue-grey ground.',
    'Rows of dark glass columns of rising height like a bar chart on a '
    + 'near-black blue-grey ground, one column edge lit warm yellow.',
    'Concentric thin glass rings around a small warm yellow glowing '
    + 'sphere, near-black blue-grey ground, calm and precise.',
    'A long calm horizon of dark glass terraces receding into a '
    + 'near-black blue-grey distance, one warm yellow line of light '
    + 'along the far edge, wide and cinematic.',
    'A staircase of pale grey frosted glass slabs rising to the right on '
    + 'a dark blue-grey ground, one warm yellow edge light on the top '
    + 'step.',
    'A single tall glass lantern holding a small warm yellow flame on a '
    + 'near-black blue-grey ground, soft reflections, calm.'] };
const FOOD = { out: OUT, tail: TAIL, subjects: SUBJECTS };

/** The home's own pictures, from the demo client's brief (Kestrel
 * Bakery, a made-up Dubai bakery): `--home`. One per band. */
export const HOME = { out: path.join(root, 'apps/web/src/app/art/bakery'),
  business: 'Kestrel Bakery',
  brief: 'A neighbourhood bakery in Dubai: sourdough, croissants, date '
    + 'and cardamom pastries, celebration cakes, orders for pick-up.',
  names: ['shopfront', 'racks', 'boxes', 'bowls', 'parcel',
    'counter'],
  ratios: ['3:4', '4:3', '4:3', '1:1', '3:4', '4:3'], width: 1000,
  tail: ' Natural window light, photographic, no text, no letters, no '
    + 'logos, no people, no watermark.',
  subjects: [
    'The front of a small neighbourhood bakery at dawn: a glass '
    + 'display case of croissants and pastries, warm light, a blue '
    + 'ceramic coffee cup on the counter.',
    'Long wooden cooling racks in a bakery kitchen holding rows of '
    + 'fresh sourdough loaves and baguettes, light steam, warm morning '
    + 'light.',
    'Three kraft bakery boxes in three sizes, small, medium and large, '
    + 'in a row on a marble counter, each tied with twine, pastries '
    + 'just visible.',
    'Overhead flat lay of six small bowls on a wooden table holding '
    + 'flour, dates, cardamom, pistachios, eggs and butter, baker\'s '
    + 'mise en place.',
    'One kraft bakery box tied with twine and a blank paper tag, ready '
    + 'for pick-up on a bakery counter, a croissant beside it.',
    'A close view of a wooden bakery counter with a small brass bell, a '
    + 'ceramic jar of wooden spoons and a stack of kraft paper bags, '
    + 'morning window light.'] };

export async function main(argv) {
  const set = argv.includes('--home') ? HOME
    : argv.includes('--ui') ? UI : FOOD;
  await ensureReferences({ pack: ['media-generation'] });
  process.env.MF_JOBS_ROOT ??= path.join(root, set === HOME
    ? 'lab/w-app-design-7/jobs' : 'lab/w-app-visual-2/jobs');
  fs.mkdirSync(set.out, { recursive: true });
  const dir = path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-app-art');
  const { writeCap, withUsage, gatedFetch } = await import(
    './lib/usage.mjs');
  writeCap(dir, set === HOME ? 3 : 100);
  const { nb3Body } = await import(
    '../packages/media-gen/src/google-current-image.ts');
  const { nb3Images } = await import(
    '../packages/media-gen/src/google-current-out.ts');
  for (let i = 0; i < set.subjects.length; i++) {
    const f = path.join(set.out, `${nameOf(set, i)}.jpg`);
    if (fs.existsSync(f) && !argv.includes('--redo')) continue;
    await make(i, withUsage, gatedFetch, nb3Body, nb3Images, set);
    console.log(`art ${i + 1} written`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
