// The image of a concept preview (LEDGER 4qf): Nano Banana 3 on fal,
// through the typed path of packages/media-gen (LEDGER 4pa, 4pc): the
// body is checked and priced by `planFalEndpoint`, sent by `runFalOp`
// with the gateway's `gatedHttp` as the seam, so the call is metered
// and capped. The references are the order's wordmark (a PNG, rasterised
// from the supplied SVG, never redrawn) and the concept's screens, sent
// as data addresses by the `/edit` function. Run under `node --import
// tsx`; every part that reaches the network is replaceable (`d`).
import { paidJobsDir } from './paid-jobs.mjs';
import { placeNow } from './paid-place.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { logoFiles } from './brand-source.mjs';
import { paidImage, slotPlace } from './paid-job.mjs';
import { MODELS } from './people-door.mjs';
import { FIRST_MODEL } from './picture-models.mjs';
import { screenFolders } from './preview-screens.mjs';

export const ENDPOINT = 'google/nano-banana-3/edit';
/** A preview is the landing page's first screen as a desktop shot
 * (LEDGER 4qj): landscape 16:9. The size is the highest fal offers up
 * to 2K. */
export const RATIO = '16:9';
export const SIZE = '2K';
export const WORDMARK = 'mubinflow-wordmark-ink.svg';
const here = new URL('../../', import.meta.url);
const PNG = [0x89, 0x50, 0x4e, 0x47];
export const isPng = (b) => PNG.every((x, i) => b[i] === x);

const LOGO = /\.(svg|png|jpe?g|webp|gif|avif|ico)$/i;
const isFile = (f) => fs.existsSync(f) && fs.statSync(f).isFile();
const inside = (dir, f) => f.startsWith(`${dir}${path.sep}`);

/** The logo files the order itself names: the client's kept ones, or
 * the one made and approved for a client with none. */
export const keptLogos = (order) => logoFiles(order?.brand?.kind
  === 'existing' ? order.brand.logo?.file : order?.logoJob?.file);

/** The wordmark file of a concept, or undefined. The concept's own
 * `logo` names come first; only a concept that names none falls back to
 * the order's kept logo files, and only an order that names none (never
 * a client job) to the supplied wordmark. A named file that is not
 * found is never swapped for another. The folders: the order's
 * `brandDir`, else (never a client job) `--brand-dir`, then the screen
 * folders: a client's order never reads the shared folder. A name is
 * data: only a picture inside those folders is taken, plus the file the
 * order's logo job recorded. */
export function wordmarkFile(order, opts = {}, concept) {
  const kept = keptLogos(order);
  const own = order?.job === 'client' ? [] : [WORDMARK];
  // an order's own brand folder stands alone: never another's mark
  const shared = order?.job === 'client' ? null : opts['brand-dir'];
  const folders = [order?.brandDir || shared,
    ...screenFolders(order, opts)].filter(Boolean).map((d) => path.resolve(d));
  const recorded = order?.logoJob?.file && path.resolve(order.logoJob.file);
  const names = concept?.logo ? logoFiles(concept.logo)
    : kept.length ? kept : own;
  for (const name of names.filter((n) => LOGO.test(n))) {
    const direct = path.resolve(name);
    if ((direct === recorded || folders.some((d) => inside(d, direct)))
      && isFile(direct)) return direct;
    for (const dir of folders) {
      const f = path.join(dir, path.basename(name));
      if (isFile(f)) return f;
    }
  }
  return undefined;
}

/** The wordmark of one concept for a run's facts `i`: the run's
 * `wordmarkOf` when set, else the fixed `wordmark`. */
export const wordmarkFor = (c, i) => (i.wordmarkOf ? i.wordmarkOf(c)
  : i.wordmark);

/** Why a concept has no wordmark, as a reason. */
export const noWordmarkReason = (c) => (c?.logo
  ? `the logo file ${c.logo} the concept names is not in the brand or `
    + 'screen folders (--brand-dir)'
  : 'no wordmark file for the order in the uploads');

/** The Chromium this machine has (site-look's finder), or null. */
async function findBrowser() {
  const { findChromium } = await import(new URL(
    'packages/site-look/src/index.ts', here).href);
  return findChromium();
}

/** An SVG as PNG bytes, drawn by the browser at 1600 px wide on a
 * transparent ground; the supplied file itself is never changed. */
export async function rasterise(file) {
  const exe = await findBrowser();
  if (!exe) throw new Error('no Chromium found to rasterise the wordmark '
    + '(site-look findChromium)');
  const req = createRequire(new URL('packages/web-capture/package.json',
    here));
  const pw = await import(pathToFileURL(req.resolve(
    'playwright-core')).href);
  const browser = await (pw.chromium ?? pw.default.chromium)
    .launch({ executablePath: exe });
  try {
    const svg = fs.readFileSync(file, 'utf8');
    const page = await browser.newPage({ viewport: { width: 1600,
      height: 400 } });
    await page.setContent(`<body style="margin:0;background:none">`
      + `<div id="w" style="width:1600px">${svg}</div></body>`);
    await page.evaluate(() => {
      const s = document.querySelector('#w svg');
      s.setAttribute('width', '1600');
      s.removeAttribute('height');
    });
    return await page.locator('#w').screenshot({ omitBackground: true });
  } finally { await browser.close(); }
}

/** The wordmark as PNG bytes: a PNG as it is, an SVG rasterised. */
export async function wordmarkPng(file, d = {}) {
  const bytes = fs.readFileSync(file);
  if (isPng(bytes)) return bytes;
  if (/\.svg$/i.test(file)) return Buffer.from(await (d.rasterise
    ?? rasterise)(file));
  throw new Error(`the wordmark ${path.basename(file)} is neither a PNG `
    + 'nor an SVG');
}

/** Bytes as PNG: as they are, or converted by ffmpeg. */
export function asPng(bytes) {
  if (isPng(bytes)) return Buffer.from(bytes);
  const tmp = fs.mkdtempSync(path.join(path.resolve('.'), '.png-'));
  try {
    fs.writeFileSync(path.join(tmp, 'in'), bytes);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(tmp,
      'in'), '-f', 'image2', '-c:v', 'png', path.join(tmp, 'out.png')]);
    return fs.readFileSync(path.join(tmp, 'out.png'));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

/** The gateway as the seam, remembering a refusal of this call: a
 * refusal sent nothing, and the seam would call it a lost submit. */
async function seamOf(d, seen) {
  const { gatedHttp, UsageRefusal } = await import('./usage.mjs');
  const inner = d.http ?? gatedHttp;
  // the gate marks the send itself, as it leaves: the wrapper says so too
  return Object.assign(async (r) => {
    try { return await inner(r); } catch (e) {
      if (e instanceof UsageRefusal) seen.refusal = e;
      throw e;
    }
  }, { marks: inner.marks });
}

/** The context of a media-gen call: the gateway is the seam; the key is
 * a dummy, the proxy adds the real one. */
async function contextOf(d, seen) {
  const { guidelinesOf } = await import('./plan-guidelines.mjs');
  return { client: d.client ?? 'agency', key: 'x',
    checklist: guidelinesOf().files,
    http: await seamOf(d, seen), timeoutMs: 600_000, filmDelivery: 'inline',
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)), ceilings: {},
    references: [] };
}

/** What the call is held against: the reference notes (LEDGER 4pk). */
async function noteCheck(d) {
  if (d.check) return d.check;
  const { motionNoteCheck } = await import(new URL(
    'packages/host-prod/src/note-source.ts', here).href);
  const got = await motionNoteCheck()('agency');
  if (!got) throw new Error('the reference notes are not on disk: '
    + 'every prompt is held against them (LEDGER 4pk)');
  return got;
}

/** One image: `{ prompt, refs: [{ label, bytes }], work }` to `{ png,
 * costUsd, stored? }`. `work` names the take: the paid door then keeps
 * it, and the same work is collected and never sent twice; `stored()` is
 * called once the bytes are filed.
 * The plan is made first; a refusal (a field, a size, a note copied)
 * throws in the plan's words before any money moves. */
export async function makeImage(i, d = {}) {
  const m = await import(new URL('packages/media-gen/src/index.ts',
    here).href);
  const uploads = i.refs.map((r) => m.makeUpload('image_urls', r.label,
    r.bytes));
  const bad = uploads.find((u) => u.ok === false);
  if (bad) throw new Error(`reference refused: ${bad.message}`);
  const maker = MODELS[i.model ?? FIRST_MODEL];
  const op = m.planFalEndpoint(maker.edit, { prompt: i.prompt,
    aspect_ratio: RATIO, ...maker.body(SIZE), output_format: 'png' }, {
    check: await noteCheck(d), uploads,
    facts: { inputPictures: i.refs.length } });
  if (op.ok === false) throw new Error(`image plan refused: ${op.message}`);
  const seen = { refusal: null };
  // the piece is the place and take, never the words; the paid key holds
  // the order as well, so a worded place is enough
  const piece = i.place ?? placeNow() ?? slotPlace();
  if (!piece) {
    throw new Error('a preview picture names its place and take: none was '
      + 'given, so nothing was sent');
  }
  const ctx = { ...await contextOf(d, seen), planId: i.planId,
    jobs: paidJobsDir(), piece, ...(i.work ? { work: i.work } : {}) };
  let stored;
  // the caller's context stays whole: its job, step and service (4tz)
  const u = await import('./usage.mjs');
  const now = u.usageContext();
  const metered = (fn) => u.withUsage({ ...now, service: now.service,
    planId: i.planId, checklist: ctx.checklist }, fn);
  const answer = (got) => {
    if (got.ok === false) throw failed(got, seen, maker.edit, op.cost);
    if (!got.files?.[0]) throw new Error('no picture came back');
    ({ stored } = got);
    return got;
  };
  // a purchase whose answer was lost is looked up, never made again
  const out = await paidImage({
    buy: async () => {
      const got = answer(await metered(() => (d.run ?? m.runFalOp)(ctx, op)));
      const png = asPng(got.files[0]);
      // the preview roads file it: this ask may be made again after
      got.stored?.();
      return { png, costUsd: op.cost / 1e6 };
    },
    look: async (had) => {
      const got = await metered(() => (d.resume ?? m.resumeFalJob)(ctx,
        { endpoint: had.endpoint, job: had.job }));
      if (seen.refusal) throw failed(got, seen);
      if (got.ok) return { png: asPng(got.files[0]) };
      return got.chargeUnknown ? { open: got.message } : { gone: true };
    } });
  return { ...out, plan: op, ...(stored ? { stored } : {}) };
}

/** The error of a failed call; a lost answer carries its job. */
function failed(got, seen, endpoint, cost) {
  if (seen.refusal) {
    return new Error(`image call failed: ${seen.refusal.message}; `
      + 'nothing was sent');
  }
  return Object.assign(new Error(`image call failed: ${got.message}`),
    got.state ? { state: got.state } : {},
    got.chargeUnknown ? { chargeUnknown: true, job: got.job ?? null,
      endpoint, costUsd: cost / 1e6 } : {});
}
