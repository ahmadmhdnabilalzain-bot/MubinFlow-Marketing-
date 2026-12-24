// The pictures of a social content order (LEDGER 4sg): every picture
// is made by Nano Banana 3 on fal (packages/media-gen, as
// tools/lib/preview-image.mjs does for concepts), metered by the usage
// gateway under the order's job and its cap. When the call is refused
// or does not answer (no key, no network, the cap), the order
// does not stop: a labelled stand-in takes the picture's place, the
// piece says so (`standIn`), the zip names the file `-standin`, and
// the refusal is returned so the run can file it. `--pictures` of
// tools/social-order-scenario.mjs runs this step again on its own.
import { keptThenLetGo, paidJobsDir }
  from './paid-jobs.mjs';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { config, premake } from './pre-make.mjs';
import { AgeRefused } from './people-age.mjs';
import { admit, makeReader } from './people-read.mjs';
import { MODELS, needOf, SIZES } from './people-render.mjs';
import { enlarge, pictureFor } from './people-size.mjs';
import { directs } from './picture-direction-check.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['picture-person', 'picture-place', 'picture-product'];

// A prompt is English and a picture holds no text of any language.
export const TAIL = ' Editorial photograph, natural light, no text, no letters,'
  + ' no logos, no watermark, no people\'s faces.';

// a scene that asks for its invented person shows them (4zb)
const PEOPLE_TAIL = ' Editorial photograph, natural light, no text, no'
  + ' letters, no logos, no watermark.';

/** A solid grey PNG (no dependency), `size` pixels square. */
export function standInPng(size = 64) {
  const row = Buffer.alloc(1 + size * 3, 0x9a);
  row[0] = 0;
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  const crcTable = Array.from({ length: 256 }, (_v, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b) => {
    let c = 0xffffffff;
    for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))]);
}

/** One render by Nano Banana 3 on fal through the typed path of
 * packages/media-gen (the plan is checked and priced first, the call
 * is metered and capped by the usage gateway): the loop's render port.
 * Returns { content, files, note, costUsd } or throws the reason. */
async function render({ prompt: full, ratio, job, dir, planId,
  stage, read }) {
  // nothing reaches the model unread for age
  await admit(full, read ?? makeReader({ job, dir }));
  const { writeCap, withUsage, gatedHttp } = await import('./usage.mjs');
  writeCap(dir, 3);
  const m = await import(new URL('../../packages/media-gen/src/index.ts',
    import.meta.url).href);
  const { motionNoteCheck } = await import(new URL(
    '../../packages/host-prod/src/note-source.ts', import.meta.url).href);
  const check = await motionNoteCheck()('agency');
  if (!check) throw new Error('the reference notes are not on disk');
  // the model and its size from the one table, by the final's use
  const at = pictureFor('place', needOf(ratio));
  const { model } = at;
  const maker = MODELS[model];
  const op = m.planFalEndpoint(maker.make, { prompt: full,
    aspect_ratio: ratio, ...maker.body(stage === 'draft' ? SIZES.draft
      : at.size), output_format: 'png' }, { check, uploads: [] });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  const { guidelinesOf } = await import('./plan-guidelines.mjs');
  const files = guidelinesOf().files;
  const c = { client: 'agency', key: 'x', http: gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    checklist: files, jobs: paidJobsDir(),
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)), references: [] };
  const got = await withUsage({ actions: ACTIONS,
    job, step: 'social-picture',
    role: 'media-generation', planId, checklist: files },
    () => m.runFalOp({ ...c, planId }, op));
  if (got.ok === false) throw new Error(got.message);
  if (!got.files?.[0]) throw new Error('no picture came back');
  keptThenLetGo(dir, got);
  const made = Buffer.from(got.files[0]);
  const bytes = stage !== 'draft' && at.enlarge
    ? enlarge(made, at.enlarge) : made;
  return { content: bytes, files: [{ name: 'picture.png', bytes }],
    note: 'the picture', costUsd: got.cost / 1e6,
    model, route: 'fal' };
}

/** One picture, through the five-step loop (LEDGER 4ty): Sonnet writes
 * the full prompt from the art direction, Nano Banana 3 renders it,
 * Opus reviews the render against the social segments, Sonnet adjusts
 * the prompt, the final render is made from it. `d` replaces the seams
 * (tests): { ask, render, config }; `order` is the order file whose
 * context the seat is given (4px). Returns { ok, bytes, record } or
 * { ok: false, why } (also while the review is held, 4ts). */
export async function makePicture({ prompt, ratio = '4:5', job, dir,
  ...d }) {
  // the pre-make gate (4tp, 4tr) is asked first: while visual making is
  // paused no call is made, not even the Sonnet draft
  // the checklist is asked of the written prompt, inside the loop, which
  // puts the guideline files in front of the writer of it (4tn)
  const { guidelinesOf } = await import('./plan-guidelines.mjs');
  const checklist = guidelinesOf(d.premake ?? config()).files;
  const refused = premake({ kind: 'pictures', madeBy: 'gateway',
    inputs: [], prompt, checklist }, d.premake ? { config: d.premake }
    : {});
  if (refused.length) return { ok: false, rule: refused[0].rule,
    why: `picture making is refused (${refused[0].rule}): `
      + `${refused[0].why}; a labelled stand-in is used` };
  // a picture with people goes through the judged door (4zi); `render`
  // is a test's stand-in for the whole network
  if (d.people && !d.render) {
    return peoplePicture({ prompt, ratio, job, dir, ...d });
  }
  let tooYoung;
  try {
    // loaded here: the director's imports reach back to the gate rules
    const { directPicture } = await import('./picture-direction.mjs');
    const { judgedTakes } = await import('./social-takes.mjs');
    const { reasonFor } = await import('./picture-reason.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    const { withUsage } = await import('./usage.mjs');
    const { generateWith } = await import('./gen-loop-ports.mjs');
    const { assetRecordOf } = await import('./gen-loop.mjs');
    const { orderAsk } = await import('./order-context.mjs');
    // the seat is given the order context first when the order is named
    const seat = d.order ? orderAsk(claudeAsk, d.order) : claudeAsk;
    const ask = d.ask ?? ((c) => withUsage({ actions: ACTIONS,
      job, step: `social-picture-${
      c.step}`, role: 'media-generation', service: 'social-content' },
      () => seat(c)));
    const shot = (plan, stage, planId) => {
      // the full prompt is checked against the art direction before any
      // render is paid for (W-PLAN-TRACE, plan-picture.mjs)
      const bad = d.planCheck?.(plan) ?? [];
      if (bad.length) throw new Error(bad.join('; '));
      return (d.render ?? render)({ prompt: plan, stage, ratio, job, dir,
        planId, people: d.people, read: d.read })
        .catch((e) => { if (e.underAge) tooYoung = e; throw e; });
    };
    const loop = (direction, take) => generateWith({ actions: ACTIONS,
      id: `${job}:picture`, kind: 'picture',
      service: 'social', madeBy: 'gateway', premakeConfig: d.premake,
      planCheck: d.planCheck, direction, take,
      fixed: [d.people ? PEOPLE_TAIL : TAIL],
      shelf: { dir, take: true, refs: [ratio, d.people ?? null, take] },
      task: 'Write the full prompt of one picture for this art direction. '
        + `Answer with the prompt only.\n\n${prompt}${direction
          ? `\n\nTake: ${direction.takes[take].idea}` : ''}` }, ask,
    { config: d.config,
      render: ({ plan, stage, planId }) => shot(plan, stage, planId) });
    // 5ck: a leading picture is directed, made in two takes of two ideas
    // and judged beside the studies; a test's stand-in seat asks neither
    // 5cm: its reason first, from the filed documents `d.docs` names
    const seatAsk = (step) => (c) => ask({ ...c, step, files: [] });
    const direction = d.direction ?? (directs(d) ? await directPicture({
      brief: prompt, ask: seatAsk('direction'),
      reason: d.reason ?? await reasonFor({ piece: prompt, docs: d.docs,
        ask: seatAsk('reason') }) }) : undefined);
    const got = direction ? await judgedTakes({ loop, direction,
      ask: (c) => ask({ ...c, step: 'takes-judge' }) })
      : { r: await loop(undefined, 0) };
    if (tooYoung) throw tooYoung;
    if (got.why) return { ok: false, why: got.why };
    const r = got.r;
    // the made picture is looked at for age too (not a test's stand-in)
    if (!d.render && !r.held) await adultPicture({ job, dir,
      d: { ...d, ask }, bytes: r.content });
    if (r.held) return { ok: false, why: 'review held (4ts)',
      record: r.record };
    // `asset(where)` is the made asset's record for the store
    // (marketingRecordAsset): model, route and this loop record's id
    return { ok: true, bytes: r.content, costUsd: r.costUsd,
      record: r.record, asset: (where) => assetRecordOf({
        content: r.content, record: r.record }, where) };
  } catch (e) {
    return failed(tooYoung ?? e);
  }
}

const failed = (e) => ({ ok: false, why: String(e?.message ?? e),
  ...(e?.underAge ? { underAge: true } : {}) });

async function adultPicture({ job, dir, d, bytes }) {
  const { ageOf } = await import('./people-verdict.mjs');
  const seen = await ageOf({ job, dir, d }, bytes);
  if (!seen.ok) throw new AgeRefused(
    'the picture may show someone under age');
}

/** A people picture by the procedure (4zi): the person cast, made,
 * accepted and kept, then the scene from their views; shown only when
 * the judge believes it was shot, else without faces, else stand-in. */
async function peoplePicture({ prompt, ratio, job, dir, model, character,
  order, refs = [], scene, ...d }) {
  try {
    const { falDoor, needOf: use } = await import('./people-door.mjs');
    const { assetRecordOf } = await import('./gen-loop.mjs');
    let ask = d.ask;
    if (!ask && order) {
      const { claudeAsk } = await import('./claude-ask.mjs');
      const { orderAsk } = await import('./order-context.mjs');
      const { withUsage } = await import('./usage.mjs');
      const seat = orderAsk(claudeAsk, order);
      ask = (c) => withUsage({ actions: ACTIONS,
        job, step: `social-picture-${c.step}`,
        role: 'media-generation', service: 'social-content' },
      () => seat(c));
    }
    // the model and size are the table's, by the final's use (4zm)
    const door = falDoor({ ...d, ask, job, dir, need: use(ratio),
      ...(model ? { model } : {}) });
    // the order's person: the one named, else the job's own
    const who = character ?? { id: `char-${job}`, dress: '',
      sheet: 'Their own everyday clothes, modest cut.' };
    const person = await door.person(who, scene ?? prompt);
    const t = await door.edit({ prompt, ratio, refs, scene,
      character: person.id });
    return { ok: true, bytes: t.bytes, costUsd: t.costUsd,
      record: t.loop, faceless: t.faceless, kept: t.record,
      asset: (where) => assetRecordOf({ content: t.bytes,
        record: t.loop }, where) };
  } catch (e) {
    return failed(e);
  }
}

/** The picture, or a labelled stand-in and why. */
export async function pictureOrStandIn(o) {
  const r = await makePicture(o);
  return r.ok ? { bytes: r.bytes, standIn: false }
    : { bytes: standInPng(), standIn: true, why: r.why,
      ...(r.underAge ? { underAge: true } : {}) };
}

/** Where the order's job folder is, under MF_JOBS_ROOT. */
export function jobDir(root, job) {
  const dir = path.join(root, 'internal', job);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
