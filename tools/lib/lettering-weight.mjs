// Whether a face can sit beside the Arabic face (bans 89 and 142), asked
// of the two drawn names before any picture is paid for.
import './logo-tsx.mjs';
import { draw } from './lettering-draw.mjs';
import { presenceFaults } from './logo-ban-lockup.mjs';

const { pathOf } = await import(new URL(
  '../../packages/vector-kit/src/paper.ts', import.meta.url).href);

/** The name on the kit's own line box (logo-kit-files.mjs): scaled by
 * its ink height. A drawn change can thin or thicken it a little, so the
 * drawing checked is the unchanged one and the gate still has the last
 * word on the kit. */
function lineOf(face, name) {
  const b = pathOf(draw(face, name, null).d).bounds;
  const k = 100 / b.height;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 `
    + `${b.width * k} 120"><g transform="scale(${k}) translate(${-b.x} `
    + `${-b.y})"><path d="${draw(face, name, null).d}"/></g></svg>`;
}

export const weightFaults = async (face, names) => (names.en && names.ar
  ? (await presenceFaults(lineOf(face, names.en),
    lineOf('arabic', names.ar))).map((f) => f.why ?? f.message
    ?? JSON.stringify(f)) : []);
