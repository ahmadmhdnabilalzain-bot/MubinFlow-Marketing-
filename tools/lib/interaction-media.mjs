// What a live opening needs made, and what a design may choose (the free
// rehearsal's holes): the model is made by the one Blender road and filed
// with its licence line; the opening is one part with one hook; a medium
// is offered only when a step can make it today.
import { openingPanelFaults, PANEL_NOTE } from './opening-panels.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { dirOf } from './make-util.mjs';
import { motionSeat } from './motion-write.mjs';
import { recordFile } from './motion-model.mjs';
import { approvedModels } from './motion-scene.mjs';
import { canRender, modelsFor } from './website-motion-maker.mjs';

/** The kinds a step can make on this host today: live 3D is made in the
 * build; film needs the motion maker joined; made 3D needs Blender too. */
export async function makeableKinds(deps = {}) {
  const joined = Boolean(deps.motionLive || deps['website-motion']);
  if (!joined) return ['live-3d'];
  return ['live-3d', 'film', ...await canRender(deps) ? ['made-3d'] : []];
}

/** The hook of the opening: the builder places this and no opening of
 * its own; the module mounts into it. */
export const HOOK = 'data-mf-opening';
export const hookNote = (plan) => (plan.needsModule?.length
  ? `\n\nThe opening is ONE part. Place exactly one <div ${HOOK}> where it `
    + 'goes, holding only the words as plain HTML, and build no opening, '
    + `canvas or second scene of your own: the module mounts into it.${
      PANEL_NOTE}`
  : '');

export function hookFaults(file, plan) {
  if (!plan.needsModule?.length) return [];
  const n = fs.readFileSync(file, 'utf8').split(`<div ${HOOK}`).length - 1;
  return n === 1 ? openingPanelFaults(file)
    : [`interaction: the page holds ${n} opening hooks <div ${HOOK}>, `
      + 'the plan needs exactly one'];
}

/** The model the plan asks of Blender, filed and licensed: { files,
 * note, costUsd } or { refusal }. */
export async function liveModel(ctx, deps, plan, concept) {
  const none = { files: [], note: '', costUsd: 0 };
  if (!plan.blender?.length) return none;
  const root = deps.jobsRoot ?? process.env.MF_JOBS_ROOT;
  let got = { models: (deps.approved ?? approvedModels)(ctx.order, [], root),
    costUsd: 0 };
  if (!got.models.length) {
    if (!deps.modelsFor && !await canRender(deps)) {
      return refuse('the opening needs a model and no Blender (bpy) is '
        + 'found on this host: our team, not the client');
    }
    const dir = path.join(dirOf(ctx.file), 'motion');
    fs.mkdirSync(dir, { recursive: true });
    const python = !deps.modelsFor && !deps.blenderClean
      ? await (deps.findBpy ?? (await import(new URL(
        '../../packages/scene-kit/src/render/index.ts', import.meta.url)
        .href)).findBpyPython)() : undefined;
    got = await (deps.modelsFor ?? modelsFor)(ctx, deps, { dir, concept,
      seat: motionSeat(ctx, deps) }, python);
    if (got.message) return refuse(got.message);
  }
  const files = got.models.map((m) => m.file ?? m);
  const lines = files.map((f) => {
    const r = JSON.parse(fs.readFileSync(recordFile(f), 'utf8'));
    return `assets/${path.basename(f)} (licence: ${r.licence.route}, made by `
      + `${r.madeBy})`;
  });
  return { files, costUsd: got.costUsd ?? 0, note: '\n\nThe model for the '
    + `scene is on file; load it, never draw it: ${lines.join('; ')}` };
}

const refuse = (why) => ({ refusal: { ok: false, code: 'not-connected',
  message: `website-interaction: ${why}` } });
