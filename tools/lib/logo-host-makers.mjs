// The real logo makers (logo-run.mjs) behind a host's records: each order
// works in its own folder, and what the client's screen reads (concepts
// with pictures, kit files, the delivery zip) is published from it.
// The fact sheet (`sheetOf`) and the model ports (`ports`) are given by
// the host: nothing is invented or paid here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { heldRoad, releaseLogo } from './logo-held.mjs';
import { listKit, makers, orderStore } from './logo-run.mjs';
import { drawRoute } from './logo-routes.mjs';

const req = createRequire(new URL('../../packages/vectorise/package.json',
  import.meta.url));
const { createCanvas, loadImage } = req('@napi-rs/canvas');
const SIDE = 800;
const NAME = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

async function pictureOf(svg) {
  const img = await loadImage(Buffer.from(svg));
  const k = SIDE / Math.max(img.width, img.height);
  const c = createCanvas(Math.round(img.width * k),
    Math.round(img.height * k));
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  return { type: 'image/png', base64: c.toBuffer('image/png')
    .toString('base64') };
}

/** The routes as the client sees them, each with any adjustment. */
async function concepts(st) {
  const over = st.get('overrides.json', {});
  const name = st.get('sheet.json').tradeName.en;
  const shown = async (r) => ({ id: r.id, name: r.name,
    picture: await pictureOf(drawRoute({ ...r, ...over[r.id] }, name)) });
  return Promise.all(st.get('sets.json', []).map(async (s) => ({
    set: s.set, concepts: await Promise.all(s.routes.map(shown)) })));
}

const fileName = (name) => path.basename(name).replace(/[^\w.-]+/g, '-')
  .replace(/^\.+/, '') || 'file';

/** `ports(dir, { brief, sheet, client, order })` answers
 * { ask, seatAsk, readBack, symbols }. */
export function hostMakers({ records, root, events, sheetOf, ports,
  keepZipFile }) {
  const dirOf = (c, o) => {
    if (!NAME.test(c) || !NAME.test(o)) throw new Error(`not an order: ${
      c}/${o}`);
    return path.join(root, c, o);
  };
  const keep = async (c, o, more) => {
    const was = await records.get('logo-work', `${c}/${o}`)
      ?? { sets: [], adjusted: 0 };
    await records.put('logo-work', `${c}/${o}`, { ...was, ...more });
  };

  /** The order's folder, brought up to the records: events, pick. */
  async function open(c, o) {
    const dir = dirOf(c, o);
    const st = orderStore(dir);
    const list = await events(c, o);
    st.put('events.json', list);
    const pick = list.filter((e) => e.kind === 'picked').at(-1)?.concept;
    if (pick) st.put('pick.json', { concept: pick });
    return { dir, st };
  }

  /** The signed sheet and the rivals, put in the folder once. */
  async function sheeted(st, c, o) {
    if (st.get('sheet.json', null)) return { ok: true };
    const made = await sheetOf(c, o);
    if (!made.ok) {
      return { ok: false, code: 'failed', message: 'fault of our checklist, '
        + 'the intake lacks: ' + made.missing.join(', ') };
    }
    for (const r of made.rivals ?? []) {
      st.save(`rivals/${fileName(r.name)}`, r.bytes);
    }
    st.put('sheet.json', made.sheet);
    st.put('brief.json', made.brief);
    return { ok: true };
  }

  /** The brief the client confirmed, when they have. */
  function signedOf(list, name) {
    const w = list.filter((e) => e.kind === 'brief-written').at(-1);
    const ok = list.filter((e) => e.kind === 'brief-approved').at(-1);
    return w && ok ? { text: w.text, by: w.by, name, said: ok.said,
      date: ok.at.slice(0, 10) } : undefined;
  }

  /** The brief is written before any maker of designs. */
  const brief = async (c, o) => {
    const { dir, st } = await open(c, o);
    const ready = await sheeted(st, c, o);
    if (!ready.ok) return ready;
    return heldRoad(dir, o, () => ports(dir, { brief: st.get('brief.json'),
      sheet: st.get('sheet.json'), client: c, order: o }).brief());
  };

  /** One step of the real makers, with the sheet made first. */
  const step = (name, publish) => async (c, o, arg) => {
    const { dir, st } = await open(c, o);
    const ready = await sheeted(st, c, o);
    if (!ready.ok) return ready;
    const m = makers({ st, ...ports(dir, { brief: st.get('brief.json'),
      sheet: st.get('sheet.json'), client: c, order: o,
      signed: signedOf(await events(c, o),
        st.get('sheet.json').tradeName.en) }) });
    const r = await heldRoad(dir, o, () => m[name](c, o, arg));
    if (r.ok && publish) await publish(st, c, o);
    return r;
  };

  const shown = async (st, c, o) => keep(c, o, { sets: await concepts(st) });
  const kit = async (st, c, o) => keep(c, o, {
    kit: {}, kitBin: Object.fromEntries(listKit(st.dir).map((f) =>
      [f.path, Buffer.from(f.bytes).toString('base64')])) });

  async function delivered(st, c, o) {
    const bytes = fs.readFileSync(path.join(st.dir, 'delivery',
      'logo-kit.zip'));
    const { sha256, files } = st.get('delivery/listing.json');
    const at = (await events(c, o)).filter((e) => e.kind === 'accepted')
      .at(-1)?.at ?? '';
    await records.put('logo-delivery', `${c}/${o}`, { client: c, order: o,
      name: 'logo-kit.zip', sha256, bytes: bytes.length,
      base64: bytes.toString('base64'), paths: files.map((f) => f.path),
      ...(keepZipFile ? { ref: keepZipFile(c, bytes), at } : {}) });
  }

  return {
    // money is allowed by the order's own events, before any port is built
    maySpend: async (c, o) => makers({ st: (await open(c, o)).st })
      .maySpend(c, o),
    brief,
    release: async (c, o, said) => releaseLogo(dirOf(c, o), o, said),
    routes: step('routes', shown),
    adjust: step('adjust', shown),
    revise: step('revise', shown),
    fix: step('fix'),
    kit: step('kit', kit),
    gates: step('gates'),
    approve: step('approve'),
    deliver: step('deliver', delivered),
  };
}
