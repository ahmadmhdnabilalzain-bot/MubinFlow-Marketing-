// The design stage of the whole-site build: the site system once, then
// every page's plan in parallel. Only what a seat got wrong is lost: a
// fault in its CSS alone drops the CSS and keeps the layout plan.
import { fallbackPlan, pageTask, planFaults, systemFaults, systemTask }
  from './design.mjs';
import { seatDesign } from './seat-run.mjs';
import { pool } from './gates.mjs';

const cssOnly = (faults) => faults.every((f) => f.startsWith('css:'));

/** A system that chose "picture" gets one in the home hero, never an
 * empty one. */
const pictureFaults = (plan, page, system) => (page.key === 'home'
  && system.scene === 'picture' && !plan?.heroScreen
  ? ['heroScreen: the site system chose "picture"; name a supplied '
    + 'screen'] : []);

/** A unit's usable answer: the JSON, the JSON without its CSS, or null. */
export function usable(unit) {
  if (!unit.faults.length) return unit.json;
  return unit.json && cssOnly(unit.faults) ? { ...unit.json, css: '' } : null;
}

export async function designOf(c, plan, deps) {
  const system = await seatDesign({ unit: 'system', task: systemTask(c),
    check: systemFaults,
    files: [...c.board ?? [], ...c.refused?.files ?? []] }, deps);
  // a refused or held system ends the build: no page is paid for on top
  // of it
  if (system.held || system.faults.length) {
    return { system, systemJson: {}, pages: [] };
  }
  const systemJson = usable(system) ?? {};
  const brief = JSON.stringify(systemJson);
  // a legal page has one plain design: no seat is paid for it
  const planOf = (page) => seatDesign({ unit: `page-${page.key}`,
    task: pageTask({ ...c, system: brief }, page),
    files: c.refused?.picturesOf(page),
    check: (j) => [...planFaults(j, page, c.screenIds, c.filed),
      ...pictureFaults(j, page, systemJson)] }, deps);
  // a review held part way stops the pages not yet started
  let held = false;
  const pages = await pool(plan.pages, 4, async (page) => {
    if (page.legal || c.composed?.(page)) {
      return { json: { hero: 'type', sections: [] }, faults: [], cost: 0 };
    }
    if (held) return { json: null, faults: [], cost: 0, held: true };
    const unit = await planOf(page);
    held ||= unit.held;
    return unit;
  });
  return { system, systemJson, pages };
}

/** Each page's plan: its seat's, else the plain design; why is noted. */
export function plansOf(design, pages, screenIds, cache) {
  const plans = {};
  const why = {};
  pages.slice(0, design.pages.length).forEach((p, i) => {
    const u = design.pages[i];
    const json = usable(u);
    if (u.faults.length) why[p.key] = u.faults;
    plans[p.key] = json ?? fallbackPlan(p, screenIds);
  });
  if (design.system.faults.length) why.system = design.system.faults;
  cache.note('design-faults', why);
  // anything of a design that was not used is reported: the step fails
  const fallbacks = Object.entries(why).map(([unit, faults]) =>
    `${unit}: ${faults.join(', ')}`);
  return { plans, fallbacks };
}
