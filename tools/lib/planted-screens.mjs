// Neutral stand-ins for a second product's screens, drawn when a test
// runs (LEDGER 5do): flat blocks, never a capture of any app. They are
// filed inside the repository, as a real screen is, and removed when
// the test's process ends.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(import.meta.url),
  '../../..');
const PRODUCT = 'MubinFlow - Marketing';

// name, width, height: the shapes a wide and a phone screen take
const SHAPES = `content-calendar 1472 1906 1074 1104
concepts 1600 824 1074 1376
concepts-ar 1600 842 1074 1498
dashboard 2880 1800 1170 1512
dashboard-ar 2880 1800 1170 1699
order-timeline 2880 1800 1170 1416
order-timeline-ar 2880 1800 1170 1496
approvals 1472 1826 1074 2720
results 1728 1216 1170 1662
results-ar 1728 1356 1170 1877`.split('\n').flatMap((line) => {
  const [name, w, h, pw, ph] = line.split(' ');
  return [[`marketing-${name}.png`, +w, +h],
    [`marketing-${name}-phone.png`, +pw, +ph]];
}).concat([['marketing-month.webp', 1472, 3450],
  ['marketing-ideas.webp', 1600, 1412],
  ['marketing-ideas-ar.webp', 1600, 1410]]);

/** The eight screens a list registers, in its order. */
export const IDS = ['content-calendar', 'concepts', 'dashboard',
  'dashboard-ar', 'order-timeline', 'order-timeline-ar', 'approvals',
  'results'].map((n) => `marketing-${n}`);

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(zlib.crc32(body) >>> 0);
  return Buffer.concat([size, body, sum]);
};

/** A grey PNG with darker bars set by the name, the same every run. */
function picture(name, w, h) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 0, 0, 0, 0], 8);
  const seed = [...name].reduce((n, c) => n + c.charCodeAt(0), 0);
  const plain = Buffer.alloc(w + 1, 232);
  plain[0] = 0;
  const bar = Buffer.from(plain);
  bar.fill(90, 1 + (w >> 3), 1 + (w >> 3) + (w >> 2) + (seed % (w >> 2)));
  const rows = Array.from({ length: h }, (_, y) =>
    (Math.floor(y * 12 / h) % 2 ? bar : plain));
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 1 })),
    chunk('IEND', Buffer.alloc(0))]);
}

const json = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1));

let made;
/** The folder of planted screens, from the repository root, with its
 * list, its labels and its record. */
export function plantedDir() {
  if (made) return made;
  const top = path.join(ROOT, '.planted');
  fs.mkdirSync(top, { recursive: true });
  const dir = fs.mkdtempSync(path.join(top, 'screens-'));
  made = path.relative(ROOT, dir);
  process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, w, h] of SHAPES) {
    // every reader takes the bytes, so a webp name holds the same kind
    fs.writeFileSync(path.join(dir, name), picture(name, w, h));
  }
  json(path.join(dir, 'assets.json'), IDS.map((id) => ({ id,
    product: PRODUCT, file: `${made}/${id}.png` })));
  json(path.join(dir, 'screens.json'), SHAPES.map(([file]) => ({
    id: path.parse(file).name, file, title: file,
    shows: file === 'marketing-content-calendar.png'
      ? 'A month of posts, drawn as a stand-in.' : 'A drawn stand-in.',
    label: 'Example: demo with fictional data' })));
  // the type size of each drawn picture, filed as a real one is
  json(path.join(dir, 'text.json'), Object.fromEntries(SHAPES.map(
    ([file]) => [path.parse(file).name, { text: 12, scale: 2 }])));
  json(path.join(dir, 'record.json'), { madeBy: 'the agency',
    bringer: 'web-developer', on: '2026-12-21',
    how: 'pictures drawn by the test itself' });
  return made;
}

const OLD = /screens\/marketing\/([^/]+)$/;
const planted = (file) => (OLD.test(String(file))
  ? `${plantedDir()}/${String(file).match(OLD)[1]}` : file);

/** The order with its second product's screens planted. */
export function plantScreens(order) {
  for (const a of order.screenAssets ?? []) a.file = planted(a.file);
  return order;
}

/** The same, written into an order file a test has copied. */
export function plantOrderFile(file) {
  json(file, plantScreens(JSON.parse(fs.readFileSync(file, 'utf8'))));
  return file;
}
