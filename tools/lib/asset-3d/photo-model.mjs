// A model made from a picture (LEDGER 4tl, the made-by path for products
// and devices): a Nano Banana 3 product picture and an image-to-3D model
// on fal, both through the usage gateway (`gatedFetch`: a job, a step, a
// cap, a usage line with the price row). The mesh is cleaned in Blender
// (blender-clean.py) and checked (glb-check.mjs). Needs
// NODE_USE_ENV_PROXY=1 where a proxy adds the fal key.
import { paidJobsDir } from '../paid-jobs.mjs';
import { badBytes } from '../paid-bytes.mjs';
import { marked } from '../paid-mark.mjs';
import { queuedOnce, resultOf } from '../paid-queue-door.mjs';
import { gatedFetch, withUsage, usageContext } from "../../lib/usage.mjs";
import { generateWith } from "../gen-loop-ports.mjs";
import { guidelinesOf } from "../plan-guidelines.mjs";

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ["picture-product"];

export const PICTURE = 'google/nano-banana-3';
export const MESH = 'fal-ai/hunyuan-3d/v3.1/pro/image-to-3d';
const QUEUE = 'https://queue.fal.run';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The prompt of a product picture: one object, plain light backdrop, no
 * words, no logo, a three-quarter view the 3D model can read. */
export const PRODUCT_SHOT = 'One single object, centred, three-quarter '
  + 'view, soft even studio light, plain light grey seamless backdrop, no '
  + 'shadow on the floor plane, sharp focus, premium finish. No text, no '
  + 'logo, no hands, no other objects.';

async function json(res, what) {
  const t = await res.text();
  if (!res.ok) throw new Error(`${what}: ${res.status} ${t}`);
  return JSON.parse(t);
}

/** One fal queue call: submit (metered), poll (free), fetch the result.
 * The job and its answer are kept in `jobs` (none with a stand-in
 * `fetchFn`) until the caller lets go of what `onRecord` names. */
export async function falCall(model, input, { every = 4000,
  limit = 100, fetchFn = gatedFetch,
  jobs = paidJobsDir(),
  onRecord } = {}) {
  const url = `${QUEUE}/${model}`;
  const body = JSON.stringify(input);
  const wait = async (sub) => {
    for (let n = 0; n < limit; n++) {
      const st = await json(await fetchFn(sub.status_url),
        `${model} status`);
      if (st.status === 'COMPLETED') {
        return resultOf(await fetchFn(sub.response_url),
          (res) => json(res, `${model} result`));
      }
      if (st.status === 'FAILED') {
        throw Object.assign(new Error(`${model} failed`), { failed: true });
      }
      await sleep(every);
    }
    throw new Error(`${model} did not finish in time`);
  };
  const got = await queuedOnce({ jobs, url, body, wait,
    send: () => marked(fetchFn)(url, { method: 'POST',
      headers: { 'content-type': 'application/json' }, body }),
    read: (res) => json(res, `${model} submit`),
    job: ({ status_url, response_url }) => ({ status_url, response_url }) });
  if (got.record) onRecord?.(got.record, got.after);
  return got.answer;
}

/** What the writer of a product picture is asked for. */
export const productPrompt = (what) =>
  `Studio product photograph of ${what}. ${PRODUCT_SHOT}`;

/** A product picture of the reviewed prompt: its address on fal. */
export async function makePicture(prompt, call = falCall) {
  const out = await call(PICTURE, { prompt,
    aspect_ratio: '1:1', resolution: '2K', num_images: 1,
    output_format: 'png' });
  const url = out.images?.[0]?.url;
  if (!url) throw new Error('no picture came back');
  return url;
}

/** The raw mesh of a picture: the address of its glb. */
export async function makeMesh(imageUrl, call = falCall) {
  const out = await call(MESH, { input_image_url: imageUrl,
    generate_type: 'Normal', enable_pbr: true });
  const url = out.model_glb?.url ?? out.model_urls?.glb?.url;
  if (!url) throw new Error('no model came back');
  return url;
}

export async function download(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

/** A model of `what` through the five-step loop (LEDGER 4ty): Sonnet
 * writes the plan (the product picture's description), Opus reviews it,
 * Sonnet adjusts it, and the picture and the image-to-3D mesh are made
 * once (the pre-make gate asks first) and judged. `d.views(glb)` gives the
 * renders it is judged from; `d.shelf` is where it is filed. `d`: { ask,
 * config, premake, call, get } replace the seams (tests). Returns { held,
 * content (the raw glb), record, prompt }; the caller cleans the mesh. */
export async function makeModel3d(what, job, d) {
  if (!d.views) throw new Error('no views: a mesh is judged from renders');
  const call = d.call ?? falCall;
  const get = d.get ?? download;
  let prompt = null;
  // the two renders name the plan call that wrote their words (4tz)
  const render = async ({ plan, planId }) => {
    // the jobs of this make, let go once the mesh is filed
    const paidRecords = [];
    let after;
    const kept = (model, input) => call(model, input, { onRecord: (r, n) => {
      paidRecords.push(r);
      after ??= n;
    } });
    const paid = () => makePicture(plan, kept);
    const at = usageContext();
    const checklist = guidelinesOf().files;
    const inPlan = (fn) => (at.job && planId
      ? withUsage({ ...at, planId, checklist }, fn) : fn());
    prompt = plan;
    const pic = await inPlan(paid);
    const at3d = await inPlan(() => makeMesh(pic, kept));
    // bought by here: what fails now is collected again, never made anew
    const owed = (e) => {
      throw Object.assign(e, { state: e.state ?? 'unknown' });
    };
    const glb = await get(at3d).catch(owed);
    // a cut or wrong file is fetched again from the job, never filed
    const bad = badBytes(glb, 'mesh');
    if (bad) owed(new Error(`the mesh is not the whole file: ${bad}`));
    return { content: glb, files: await d.views(glb),
      note: 'renders of the cleaned model, all round',
    model: 'hunyuan-3d-v3.1', route: 'fal', paidRecords, after };
  };
  const made = await generateWith({ actions: ACTIONS,
    id: job, kind: '3d', service: d.service,
    madeBy: 'gateway-picture+image-to-3d+blender-clean',
    model: 'nano_banana_3', makerKind: 'picture', fixed: [PRODUCT_SHOT],
    premakeKind: 'models-3d', premakeConfig: d.premake,
    ...(d.shelf ? { shelf: d.shelf } : {}),
    task: 'Write the full prompt of one studio product photograph that a '
      + `3D model is made from. Answer with the prompt only.\n\n${
        productPrompt(what)}` },
  d.ask, { config: d.config, folder: d.folder, render });
  return { ...made, prompt };
}
