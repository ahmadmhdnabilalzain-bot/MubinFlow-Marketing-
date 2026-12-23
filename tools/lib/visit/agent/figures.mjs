// The figures of the page now open, from a load with an empty cache at
// desktop and at phone size: weight, first picture, load, 3D files,
// frame rate and page height.
import { applyMode } from './screen.mjs';

const MODEL = /\.(glb|gltf|drc|fbx|obj|usdz|splat|ply|spz)($|\?)/i;
const TEXTURE = /\.(ktx2?|basis|hdr|exr)($|\?)/i;
const QUIET_MS = 3000;
const LIMIT_MS = 25_000;

const PAGE = `(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const paint = performance.getEntriesByName('first-contentful-paint')[0];
  return { firstPictureMs: paint ? Math.round(paint.startTime) : null,
    loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
    heightPx: document.documentElement.scrollHeight };
})()`;

const kb = (n) => Math.round(n / 1024);

/** Rows of `{ url, type, bytes }` as the figures of one load. */
export function summarise(rows) {
  const total = (list) => kb(list.reduce((a, r) => a + r.bytes, 0));
  const byType = {};
  for (const r of rows) {
    byType[r.type] = (byType[r.type] ?? 0) + r.bytes;
  }
  const files = (re) => rows.filter((r) => re.test(r.url)).map((r) => ({
    file: r.url.split('?')[0].split('/').at(-1).slice(0, 60),
    kb: kb(r.bytes) })).sort((a, b) => b.kb - a.kb);
  const models = files(MODEL);
  const textures = files(TEXTURE);
  return { requests: rows.length, totalKb: total(rows),
    kbByType: Object.fromEntries(Object.entries(byType)
      .map(([k, v]) => [k, kb(v)])),
    models: models.slice(0, 20), textures: textures.slice(0, 20),
    modelCount: models.length, textureCount: textures.length };
}

/** Follows the network events of one load; `m.net` is fed by main. */
export function collect(events) {
  const open = new Map();
  const rows = [];
  for (const [method, p] of events) {
    if (method === 'Network.requestWillBeSent') {
      open.set(p.requestId, { url: p.request.url, type: p.type ?? 'Other' });
    }
    if (method === 'Network.loadingFinished' && open.has(p.requestId)) {
      rows.push({ ...open.get(p.requestId), bytes: p.encodedDataLength });
      open.delete(p.requestId);
    }
  }
  return rows.filter((r) => !r.url.startsWith('data:'));
}

/** Loads again and waits until the network has been quiet. */
async function load(m) {
  m.net = [];
  const start = m.clock();
  await m.send('Page.reload', { ignoreCache: true });
  let seen = -1;
  let since = start;
  let quietAt = null;
  while (m.clock() - start < LIMIT_MS) {
    await m.sleep(500);
    if (m.net.length !== seen) [seen, since] = [m.net.length, m.clock()];
    else if (m.clock() - since >= QUIET_MS) {
      quietAt = since - start;
      break;
    }
  }
  const events = m.net;
  m.net = null;
  return { quietMs: quietAt, rows: collect(events) };
}

async function one(m, mode) {
  m.mode = mode;
  await applyMode(m.send, mode);
  const { quietMs, rows } = await load(m);
  const page = await m.evaluate(PAGE);
  return { ...page, networkQuietMs: quietMs, fps: await m.fps(),
    ...summarise(rows) };
}

export async function figures(m) {
  if (m.rec.on()) throw new Error('stop the recording first');
  const before = m.mode;
  await m.send('Network.setCacheDisabled', { cacheDisabled: true });
  try {
    return { desktop: await one(m, 'desktop'),
      phone: await one(m, 'phone') };
  } finally {
    await m.send('Network.setCacheDisabled', { cacheDisabled: false });
    m.mode = before;
    await applyMode(m.send, before);
    await m.send('Page.reload');
  }
}
