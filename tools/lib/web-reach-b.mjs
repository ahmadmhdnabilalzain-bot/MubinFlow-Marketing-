// The web-b blocks that need a build step before a page can hold them
// (LEDGER 4vy): msdf-text (font atlas and shaping table), alpha-loop
// (WebM, mov and sequence from frames), ar-viewer
// (a plain model, no AR words in the mount) and audio-bed (sound files
// and manifest). One door for the assembler's check; null for others.
import { msdfBuild } from './web-reach-msdf.mjs';
import { arBuild } from './web-reach-ar.mjs';
import { audioBuild } from './web-reach-audio.mjs';
import { alphaBuild } from './web-reach-alpha.mjs';

export const REACH_B = { 'msdf-text': msdfBuild, 'ar-viewer': arBuild,
  'audio-bed': audioBuild, 'alpha-loop': alphaBuild };

/** { faults, extra } for these three blocks; null for any other. */
export async function reachBFaults(d, props, inner, ctx) {
  const run = REACH_B[d.id];
  return run ? run(props, inner, ctx) : null;
}
