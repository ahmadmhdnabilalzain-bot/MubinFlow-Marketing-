// The real title doors: the studio's pieces, each order checked for
// reading time and for Blender itself, rendered as a queued job, and the
// file checked for a transparent ground before it is laid.
import { overlayTitle } from './social-genfilm-title.mjs';
import { queued } from './title-queue.mjs';

const at = (rel) => import(new URL(rel, import.meta.url).href);
const STUDIO = '../../packages/studio/src/';

export function titlePorts() {
  const job = async (order, dir) => {
    const { titleName } = await at(`${STUDIO}titles/make.ts`);
    const { planOf } = await at(`${STUDIO}titles/order.ts`);
    return queued({ order, dir, name: titleName(planOf(order)) });
  };
  return {
    async titleCheck(order) {
      const { planOf, readingProblem } = await at(`${STUDIO}titles/order.ts`);
      const { findBpyPython } = await at(
        '../../packages/studio/three-d/src/blender.ts');
      const plan = planOf(order);
      const short = readingProblem(plan);
      if (short) throw new Error(short);
      if (order.piece === 'hero' && !findBpyPython()) throw new Error(
        'Blender is not on this host, so the title cannot be made; nothing '
        + 'was made');
      return { seconds: plan.seconds };
    },
    titleStart: async (order, dir) => { await job(order, dir); },
    async title(order, dir) {
      const got = await job(order, dir);
      if (got.pending) return got;
      const { probeAlpha } = await at(`${STUDIO}alpha-encode.ts`);
      const alpha = await probeAlpha(got.file);
      if (!alpha.hasAlpha) throw new Error('the title has no transparent '
        + 'ground, so it is not laid');
      return got;
    },
    layTitle: async (film, pieces) => overlayTitle(film, pieces),
  };
}
