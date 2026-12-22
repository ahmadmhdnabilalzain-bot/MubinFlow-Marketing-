// The render of a people or place picture on fal: the model from the one
// table (4zm), the prompt read for age before it is sent, the call
// planned, priced and metered.
import { craftMap } from './craft-handover.mjs';
import { admit, makeReader } from './people-read.mjs';

const here = new URL('../../', import.meta.url);

/** `need` is the final's largest use, { width, height } in pixels: a
 * picture is never enlarged to fill it. */
export function pictureModel(kind, need) {
  const row = craftMap().pictureModels[kind];
  const pixels = need ? need.width * need.height : 0;
  if (!row.coversPixels || pixels <= row.coversPixels) return row.model;
  if (pixels > row.largerUpToPixels) throw new Error(
    `no picture model makes ${need.width}x${need.height} without enlarging`);
  return row.larger;
}

/** The largest use of a final of this shape, as our layouts draw it. */
const USES = { '4:5': [1080, 1350], '9:16': [1080, 1920],
  '1:1': [1080, 1080], '2:3': [1080, 1620] };
export const needOf = (ratio) => {
  const [width, height] = USES[ratio] ?? USES['4:5'];
  return { width, height };
};

export const SIZES = { draft: '1K', final: '2K' };
// casting views keep their own size, whatever the final of a piece
export const VIEW_SIZES = Object.freeze({ draft: '1K', final: '2K' });
export const MODELS = {
  nano_banana_3: { make: 'google/nano-banana-3',
    edit: 'google/nano-banana-3/edit',
    body: (size) => ({ resolution: size, num_images: 1 }) },
  flux_3_1: { make: 'blackforestlabs/flux-3.1/text-to-image',
    edit: 'blackforestlabs/flux-3.1/edit-image',
    body: (size) => ({ resolution: size.toLowerCase() }) },
  // one size only, about 2.4 megapixels
  muse_image_2: { make: 'meta/muse-image-2', edit: 'meta/muse-image-2/edit',
    body: () => ({ num_images: 1 }) },
};

async function doorsOf(d) {
  const m = d.media ?? await import(new URL(
    'packages/media-gen/src/index.ts', here).href);
  const check = d.check ?? await (await import(new URL(
    'packages/host-prod/src/note-source.ts', here).href))
    .motionNoteCheck()('agency');
  if (!check) throw new Error('the reference notes are not on disk');
  return { m, check };
}

function planOf({ m, check, model, size, prompt, ratio, uploads }) {
  const ups = uploads.map((r) => m.makeUpload('image_urls', r.label,
    r.bytes));
  const badUp = ups.find((x) => x.ok === false);
  if (badUp) throw new Error(`reference refused: ${badUp.message}`);
  const maker = MODELS[model];
  const op = m.planFalEndpoint(ups.length ? maker.edit : maker.make, {
    prompt, aspect_ratio: ratio, ...maker.body(size),
    output_format: 'png' }, { check, uploads: ups,
    facts: { inputPictures: ups.length } });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  return op;
}

/** One render on fal of an endpoint, metered under the job. */
export async function renderPeople({ model, size, prompt, ratio, uploads,
  step, planId, job, dir, d }) {
  await admit(prompt, d.read ?? makeReader({ job, dir, ask: d.small }));
  const u = await import('./usage.mjs');
  const { m, check } = await doorsOf(d);
  const op = planOf({ m, check, model, size, prompt, ratio, uploads });
  const files = d.checklist ?? (await import('./plan-guidelines.mjs'))
    .guidelinesOf(d.premake).files;
  const ctx = { client: 'agency', key: 'x', http: d.http ?? u.gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    references: [], planId, checklist: files };
  const got = await u.withUsage({ job, step, role: 'media-generation',
    service: 'social-content', planId, checklist: files },
  () => (d.run ?? m.runFalOp)(ctx, op));
  if (got.ok === false) throw new Error(got.message);
  if (!got.files?.[0]) throw new Error('no picture came back');
  return { bytes: Buffer.from(got.files[0]), costUsd: got.cost / 1e6 };
}
