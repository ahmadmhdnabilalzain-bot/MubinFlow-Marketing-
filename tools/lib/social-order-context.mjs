// The doors every part of the social order's seams goes through: the
// metered model call under the order's job, the kept files and the brief.
import { keptJson } from './needed-file.mjs';
import { withScreens } from './social-layout-screens.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { loadApprovals } from './approvals.mjs';
import { jobDir } from './social-pictures.mjs';
import { withUsage, ORDER_ID, writeOrderId } from './usage.mjs';
import { filesText } from './social-motion-files.mjs';
import { byPieceAgents } from './action-steps.mjs';
import { carryRetrieved } from './plan-trace-seams.mjs';
import { defaultBrand } from './social-design-spec.mjs';
import { socialMemory } from './social-order-memory.mjs';
import { noTry } from './kept-try.mjs';
import { inTerms } from './social-order-terms.mjs';
import { signedWriter } from './social-writer-seat.mjs';
import { keepsForm } from './social-month-forms.mjs';
import { gateCopy, writeBrief } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';
import { layoutStep } from './social-layout-seam.mjs';
import { makeTagged } from './social-order-form.mjs';
import { root } from './social-order-kept.mjs';
import { orderTalks } from './talk-seat.mjs';

export function contextDoors(k) {
  const {
    base, job, jobsRoot, catalogue, brandOf, hashtags, memory, filesGiven,
    designer, given, talkSeat
  } = k;
  // a brief that cannot be read is said as that, never a bare fault
  const plainBrief = async (c, o) => {
    try { return await k.plainBrief(c, o); } catch (e) {
      throw new Error(`unreadable: the client brief of order ${o} cannot `
        + `be read (${e.message})`, { cause: e });
    }
  };
  const agents = keepsForm(signedWriter(byPieceAgents(inTerms(
    carryRetrieved(given)))));
  const jobOf = typeof job === 'function' ? job : () => job;
  // the client's own files (a 3D model, a Lottie, a Rive file, a clip),
  // attached on the order form: the writer is told their ids, the
  // steps that use them read them (pu-file-door, f-restyle)
  const clientFiles = async (c, o) => (await filesGiven?.(c, o)) ?? {};
  const catFor = async (c, o) => {
    const more = filesText(await clientFiles(c, o));
    return more ? `${catalogue ?? ''}${more}` : catalogue;
  };
  const door = async (step, role, c, o, fn) => {
    if (ORDER_ID.test(o)) {
      writeOrderId(jobDir(jobsRoot, jobOf(o)), o, 'social-content');
    }
    writeBrief(jobsRoot, o, await plainBrief(c, o),
      new Date().toISOString().slice(0, 10));
    return withUsage({ job: jobOf(o), step, role, order: o,
      service: 'social-content', root: jobsRoot }, fn);
  };
  const matrix = loadApprovals(root);
  const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
  const names = org.agents.map((a) => a.id);
  const dir = (c, o) => path.join(base, 'pieces', c, o);
  const sidecar = (c, o, id) => path.join(dir(c, o), `${id}.json`);
  // what a buyer chose and what a buyer read are kept with the work
  const filed = (c, o, v) => {
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.appendFileSync(path.join(dir(c, o), 'buyer-readings.jsonl'),
      `${JSON.stringify(v)}\n`);
  };
  // a piece's record that cannot be read is one row, never a raw fault
  const written = (c, o, id) => {
    const got = keptJson(sidecar(c, o, id), 'kept piece record',
      { dir: dir(c, o), job: jobOf(o) });
    if (got === null) throw new Error(`no piece ${id} is kept`);
    return got;
  };
  // client memory (rules 4vc, 4vy): the agents read the history
  const mem = socialMemory({ on: memory, base, dir, written });
  const remembered = mem.briefWith(plainBrief);
  // the writer knows which product screens there are to show, so a slide
  // promises nothing its picture cannot prove
  const briefOf = async (c, o) => withScreens(await remembered(c, o),
    await brandOf?.(c, o));
  const brandFor = async (c, o) => (await brandOf?.(c, o))
    ?? defaultBrand((await briefOf(c, o)).business);
  const langsOf = async (c, o) => languagesOf(await briefOf(c, o));
  // every answer of the writer passes this: the order's languages only
  const gated = async (c, o, w) => gateCopy(w, await langsOf(c, o));
  // the writer's kept words are not used up by a silent designer
  const lay = designer && layoutStep({ designer, door, briefOf, brandFor,
    silent: (c, o) => noTry(path.join(jobDir(jobsRoot, jobOf(o)),
      'words')) });
  const tagged = makeTagged({ hashtags, agents, door, briefOf,
    catalogue });
  // the order's talks between our agents, kept with its work, and the
  // seat each side of one is asked by
  const talksOf = (c, o) => orderTalks(base, c, o, jobOf(o));
  const talkSay = (c, o) => (role, step, task, channel) => {
    if (!talkSeat) throw new Error('this order has no seat for its talks');
    return door(`social-talk-${step}`, role, c, o,
      () => talkSeat(task, channel));
  };
  return {
    talksOf, talkSay,
    agents, jobOf, clientFiles, catFor, door, matrix, org, names, dir,
    sidecar, filed, written, mem, remembered, briefOf, brandFor, langsOf,
    gated, lay, tagged
  };
}
