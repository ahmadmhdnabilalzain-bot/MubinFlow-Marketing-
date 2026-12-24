// One idea to one clean symbol: the idea is checked and judged, its
// request built, a few pictures made inside the budget, each cleaned
// and checked; the closest to its picture is kept. The picture maker,
// the judge and the letter reader are ports: nothing is paid here.
import './logo-tsx.mjs';
import { OFFERED } from './logo-routes.mjs';
import { shapesOf } from './logo-svg.mjs';
import {
  buildSymbolRequest, CANDIDATES, ideaFaults, judgeIdea, sha,
} from './logo-symbol.mjs';

const VEC = await import(new URL(
  '../../packages/vectorise/src/index.ts', import.meta.url).href);

/** The library we hold, as silhouettes to stay unlike. */
export const libraryShapes = () => OFFERED.map((l) => ({ id: `library `
  + `mark ${l.id}`, d: shapesOf(l.draw(['#000000', '#000000', '#000000',
    '#000000'], 'x')).map((s) => s.d).join('') }));

/** One picture, cleaned and checked; its faults when it fails. */
async function candidate(request, ports, others) {
  const shot = await ports.picture(request);
  const pictureSha = sha(shot.bytes);
  const spent = shot.costUsd ?? request.costUsd;
  try {
    const { master, mask } = await VEC.cleanMaster(shot.bytes);
    const c = await VEC.checkMaster({ master, picture: mask,
      read: ports.read, others });
    if (c.faults.length) return { spent, faults: c.faults };
    return { spent, overlay: c.overlay, symbol: { request, pictureSha,
      master: { ...master, pictureSha, sha: sha(master.d) } } };
  } catch (e) {
    if (!(e instanceof VEC.PictureRefused)) throw e;
    return { spent, faults: e.faults };
  }
}

/** `ports`: { picture, judge, read, model, maxUsd, rivals?, root? }. */
export async function makeSymbol(idea, { sector, ports, taken = [] }) {
  const no = (faults, spentUsd = 0) => ({ ok: false, faults, spentUsd });
  if (!ports?.picture || !ports.read) {
    return no(['no picture maker or letter reader is wired (5be)']);
  }
  const bad = ideaFaults(idea);
  if (bad.length) return no(bad);
  const judged = await judgeIdea(idea, ports.judge, sector);
  if (!judged.ok) return no([`idea refused: ${judged.reasons.join('; ')}`]);
  const built = buildSymbolRequest(idea, ports.model, ports.root);
  if (!built.ok) return no(built.faults);
  const others = [...libraryShapes(), ...ports.rivals ?? [], ...taken];
  let spent = 0, best = null;
  const faults = [];
  for (let i = 0; i < CANDIDATES; i++) {
    if (spent + built.request.costUsd > ports.maxUsd) {
      console.error(`spend flag (the run goes on): USD ${spent.toFixed(4)} is `
        + `spent and the expected figure is USD ${ports.maxUsd}`);
    }
    const c = await candidate(built.request, ports, others);
    spent += c.spent;
    if (!c.symbol) faults.push(`candidate ${i + 1}: ${c.faults.join('; ')}`);
    else if (!best || c.overlay > best.overlay) best = c;
  }
  if (!best) return no(faults.length ? faults
    : ['no picture was made'], spent);
  return { ok: true, symbol: { ...best.symbol, idea }, spentUsd: spent };
}
