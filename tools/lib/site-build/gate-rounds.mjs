// The gate rounds of the whole-site build: assemble, gate every page,
// repair only what failed. All faults at once, never the whole site.
import path from 'node:path';
import { siteQaFaults } from '../site-qa.mjs';
import { qaWithLook } from '../cheap-look/gate.mjs';
import { reviewBuilt } from '../cheap-look/built.mjs';
import { QA_STANDINS } from './pages/needs.mjs';
import { FORM_HANDLER } from '../site-form-bind.mjs';
import { siteFileFaults } from '../site-qa-files.mjs';
import { checkSeoGeoDir } from '../seo-geo-gates.mjs';
import { hardenSite } from '../site-harden.mjs';
import { fallbackPlan, pageTask, planFaults, systemFaults, systemTask }
  from './design.mjs';
import { seatDesign } from './seat-run.mjs';
import { composeSite, targets } from './compose.mjs';
import { layoutFaults, pool } from './gates.mjs';
import { isScreenFault } from './screen-gates.mjs';
import { toldHome } from './story/styles.mjs';
import { designPass } from './look.mjs';

/** What a stop for a held review says. */
export const HELD = 'review held (4ts): the drafts made so far are kept '
  + 'and not paid for again';

/** Every gate on every page: Map file -> faults. */
async function gateAll(ctx, plan, d) {
  const files = targets(plan).map((t) => t.file);
  const known = [...Object.keys(ctx.screens ?? {}), ...Object.values(
    ctx.stories ?? {}).flatMap((s) => Object.keys(s.pictures))];
  const layout = await (d.layout ?? layoutFaults)(ctx.out, files, known,
    { repeats: toldHome(ctx) });
  const gate = d.qa ?? ((f, o) => qaWithLook(f, o, siteQaFaults));
  const found = await pool(files, 3, async (f) => [f, await gate(
    path.join(ctx.out, f), { handlers: [FORM_HANDLER], root: ctx.out,
      ...QA_STANDINS })]);
  const faults = new Map(found.map(([f, list]) => [f,
    [...list, ...(layout.faults.get(f) ?? [])]]));
  return { faults, lab: layout.lab };
}

const count = (map) => [...map.values()].reduce((n, l) => n + l.length, 0);

/** Which pages the faults belong to. */
const failing = (plan, faults) => plan.pages.filter((p) => plan.languages
  .some((l) => faults.get(p.files[l])?.length));

const sharedFaults = (faults) => {
  const lists = [...faults.values()];
  return lists.length > 1 ? [...new Set(lists[0])].filter((f) => lists
    .every((l) => l.includes(f))) : [];
};

/** A fault as a seat is told it: without the timing read on this run,
 * so a rerun asks the same words and the kept answer is used. */
const steady = (list) => [...new Set(list.map((f) => f
  .replace(/largest paint \d+ ms is/, 'largest paint is')
  .replace(/layout shift [\d.]+ is/, 'layout shift is')))];

/** Repairs only what failed: the failing pages' plans are asked again
 * with all their faults at once; after that their own CSS is
 * dropped (the plain design), which costs nothing. */
async function repair(state, plan, faults, round, c, deps) {
  // a page laid out in code has no plan of a seat to ask again
  const bad = failing(plan, faults).filter((p) => !c.composed?.(p));
  const own = failing(plan, faults).filter((p) => c.composed?.(p));
  const shared = [...sharedFaults(faults), ...own.flatMap((p) => plan
    .languages.flatMap((l) => faults.get(p.files[l]) ?? []))];
  // a fault every page has, or a coded page has with the system's CSS
  // alone, is the site system's: ask the system, and ask it again while
  // no page of a seat's own is left to mend
  if (shared.length && (round === 0 || !bad.length)) {
    const task = `${systemTask(c)}\n\nThe built site was refused: ${
      steady(shared).join('; ')}. Answer with the whole corrected JSON.`;
    const r = await seatDesign({ unit: 'system', task, files: c.board,
      check: systemFaults }, deps);
    state.cost += r.cost;
    state.held = r.held;
    if (!r.held && !r.faults.length) state.ctx.systemCss = r.json.css ?? '';
    return;
  }
  for (const page of bad) {
    const said = plan.languages.flatMap((l) => faults.get(page.files[l])
      ?? []);
    if (round > 0) {
      state.ctx.plans[page.key] = fallbackPlan(page, c.screenIds);
      state.ctx.systemCss = '';
      state.fallbacks.push(`${page.key}: refused twice: ${said.join(', ')}`);
      continue;
    }
    const task = `${pageTask({ ...c, system: JSON.stringify(state.design
      .systemJson) }, page)}\n\nThe built page was refused: ${steady(said).join(
      '; ')}. Answer with the whole corrected JSON.`;
    const r = await seatDesign({ unit: `page-${page.key}`, task,
      check: (j) => planFaults(j, page, c.screenIds, c.filed) }, deps);
    state.cost += r.cost;
    state.held = r.held;
    if (r.held) return;
    if (!r.faults.length) state.ctx.plans[page.key] = r.json;
  }
}

/** The faults of coded pages that stay without the seat's CSS: they are
 * our own code's. No seat can mend them, so none is paid to try. */
async function codeFaults(state, plan, faults, c, d) {
  const own = failing(plan, faults).filter((p) => c.composed?.(p));
  if (!own.length && ![...faults.values()].flat().some(isScreenFault)) {
    return [];
  }
  const bare = state.ctx.systemCss ? (await composed({ ...state,
    ctx: { ...state.ctx, systemCss: '' } }, plan, d)).faults : faults;
  // code places every screen, on a seat's page too: no seat is asked
  const files = new Set(own.flatMap((p) => plan.languages.map((l) =>
    p.files[l])));
  return [...bare].flatMap(([file, list]) => list
    .filter((f) => files.has(file) || isScreenFault(f))
    .map((f) => `${file}: ${f}`));
}

/** The flow's own SEO and GEO page gates (4tc), by page file, so a
 * refusal is met here and not after the record is filed. */
function seoFaults(dir, { origin, signedScreen }) {
  const out = new Map();
  if (!origin) return out;
  for (const p of checkSeoGeoDir(dir, { origin, level: 'page',
    config: { signedScreen } }).problems) {
    const at = new URL(p.where, origin).pathname.replace(/^\//, '');
    const file = /(^|\/)$/.test(at) ? `${at}index.html` : at;
    out.set(file, [...(out.get(file) ?? []), `seo ${p.gate}: ${p.message}`]);
  }
  return out;
}

/** Composes the site and runs every gate: { faults, lab }. */
async function composed(state, plan, d) {
  let faults = await (d.compose ?? composeSite)(state.ctx, plan, {
    check: d.check, harden: d.harden });
  let lab = new Map();
  if (count(faults)) return { faults, lab };
  ({ faults, lab } = await gateAll(state.ctx, plan, d));
  if (count(faults) || (d.harden ?? hardenSite) !== hardenSite) {
    return { faults, lab };
  }
  const files = siteFileFaults(d.out);
  if (files.length) faults = new Map([['index.html', files]]);
  for (const [f, l] of seoFaults(d.out, state.ctx)) {
    faults.set(f, [...(faults.get(f) ?? []), ...l]);
  }
  return { faults, lab };
}

export async function gateRounds(state, plan, c, d, deps) {
  let faults = new Map();
  let lab = new Map();
  for (let round = 0; round < 3; round += 1) {
    ({ faults, lab } = await composed(state, plan, d));
    // every round's faults are kept beside the cache, to troubleshoot
    d.cache.note(`round-${round}`, Object.fromEntries(faults));
    if (!count(faults) || round === 2) break;
    const ours = await codeFaults(state, plan, faults, c, d);
    if (ours.length) return { ok: false, code: 'failed', cost: state.cost,
      faults: [...ours, 'our own page code is at fault: no seat was asked'] };
    await repair(state, plan, faults, round, c, deps);
    if (state.held) return { ok: false, code: 'not-connected', held: true,
      cost: state.cost, faults: [HELD] };
  }
  const listed = [...faults].flatMap(([f, l]) => l.map((x) => `${f}: ${x}`));
  // a plain design standing in for a refused one never reaches the client
  listed.push(...[...new Set(state.fallbacks)].map((f) =>
    `design: plain design used for ${f}`));
  if (listed.length) return { ok: false, code: 'failed', cost: state.cost,
    faults: listed };
  const look = d.look ? await designPass(state, c, d, deps, async () => {
    const again = await composed(state, plan, d);
    lab = again.lab;
    return again.faults;
  }) : null;
  const eye = await reviewBuilt(state.ctx.out, d);
  state.cost += eye.costUsd ?? 0;
  if (!eye.ok) return { ok: false, code: 'failed', cost: state.cost,
    faults: eye.faults };
  return { ok: true, cost: state.cost, plan, lab, look, eye, ctx: state.ctx,
    fallbacks: [...new Set(state.fallbacks)],
    record: state.design.system.record };
}
