// The real title doors: the studio's Blender hero title, its order checked
// for reading time and for Blender itself, and the file checked for a
// transparent ground before it is laid.
import { overlayTitle } from './social-genfilm-title.mjs';

const at = (rel) => import(new URL(rel, import.meta.url).href);
const STUDIO = '../../packages/studio/src/';

export function titlePorts() {
  return {
    async titleCheck(order) {
      const { planOf, readingProblem } = await at(`${STUDIO}titles/order.ts`);
      const { findBpyPython } = await at(
        '../../packages/studio/three-d/src/blender.ts');
      const plan = planOf(order);
      const short = readingProblem(plan);
      if (short) throw new Error(short);
      if (!findBpyPython()) throw new Error('Blender is not on this host, '
        + 'so the title cannot be made; nothing was made');
      return { seconds: plan.seconds };
    },
    async title(order, dir) {
      const { makeTitle } = await at(`${STUDIO}titles/make.ts`);
      const { probeAlpha } = await at(`${STUDIO}alpha-encode.ts`);
      const made = await makeTitle(order, dir);
      const alpha = await probeAlpha(made.file);
      if (!alpha.hasAlpha) throw new Error('the title has no transparent '
        + 'ground, so it is not laid');
      return made;
    },
    layTitle: async (film, title, start) => overlayTitle(film, title, start),
  };
}
