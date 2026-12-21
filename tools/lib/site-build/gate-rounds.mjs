// The gate rounds of the whole-site build: assemble, gate every page,
// repair only what failed. All faults at once, never the whole site.
import path from 'node:path';
import { siteQaFaults } from '../site-qa.mjs';
import { FORM_HANDLER } from '../site-form-bind.mjs';
import { siteFileFaults } from '../site-qa-files.mjs';
import { hardenSite } from '../site-harden.mjs';
import { fallbackPlan, pageTask, planFaults, systemFaults, systemTask }
  from './design.mjs';
import { seatDesign } from './seat-run.mjs';
import { composeSite, targets } from './compose.mjs';
import { layoutFaults, pool } from './gates.mjs';

/** Every gate on every page: Map file -> faults. */
async function gateAll(ctx, plan, d) {
  const files = targets(plan).map((t) => t.file);
  const layout = await (d.layout ?? layoutFaults)(ctx.out, files);
  const found = await pool(files, 3, async (f) => [f, await (d.qa
    ?? siteQaFaults)(path.join(ctx.out, f), { handlers: [FORM_HANDLER] })]);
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
    .every((l) => l.includes(f))).slice(0, 8) : [];
};

/** Repairs only what failed: the failing pages' plans are asked again
 * with all their faults at once; after that their own CSS and scene are
 * dropped (the plain design), which costs nothing. */
async function repair(state, plan, faults, round, c, deps) {
  const bad = failing(plan, faults);
  const shared = sharedFaults(faults);
  // a fault every page has is the site system's: ask the system once
  if (round === 0 && shared.length) {
    const task = `${systemTask(c)}\n\nThe built site was refused on every `
      + `page: ${shared.join('; ')}. Answer with the whole corrected JSON.`;
    const r = await seatDesign({ unit: 'system', task, files: c.board,
      check: systemFaults }, deps);
    state.cost += r.cost;
    if (!r.faults.length) state.ctx.systemCss = r.json.css ?? '';
    return;
  }
  for (const page of bad) {
    const said = plan.languages.flatMap((l) => faults.get(page.files[l])
      ?? []).slice(0, 12);
    if (round > 0) {
      state.ctx.plans[page.key] = fallbackPlan(page, c.screenIds);
      if (page.key === 'home') state.ctx.scene = null;
      state.ctx.systemCss = '';
      state.fallbacks.push(page.key);
      continue;
    }
    const task = `${pageTask({ ...c, system: JSON.stringify(state.design
      .systemJson) }, page)}\n\nThe built page was refused: ${said.join(
      '; ')}. Answer with the whole corrected JSON.`;
    const r = await seatDesign({ unit: `page-${page.key}`, task,
      check: (j) => planFaults(j, page, c.screenIds) }, deps);
    state.cost += r.cost;
    if (!r.faults.length) state.ctx.plans[page.key] = r.json;
  }
}

export async function gateRounds(state, plan, c, d, deps) {
  let faults = new Map();
  let lab = new Map();
  for (let round = 0; round < 3; round += 1) {
    faults = await composeSite(state.ctx, plan, { check: d.check,
      harden: d.harden });
    if (!count(faults)) {
      ({ faults, lab } = await gateAll(state.ctx, plan, d));
      if (!count(faults) && (d.harden ?? hardenSite) === hardenSite) {
        const files = siteFileFaults(d.out);
        if (files.length) faults = new Map([['index.html', files]]);
      }
    }
    // every round's faults are kept beside the cache, to troubleshoot
    d.cache.note(`round-${round}`, Object.fromEntries(faults));
    if (!count(faults) || round === 2) break;
    await repair(state, plan, faults, round, c, deps);
  }
  const listed = [...faults].flatMap(([f, l]) => l.map((x) => `${f}: ${x}`));
  if (listed.length) return { ok: false, code: 'failed', cost: state.cost,
    faults: listed };
  return { ok: true, cost: state.cost, plan, lab, ctx: state.ctx,
    fallbacks: [...new Set(state.fallbacks)],
    record: state.design.system.record };
}
