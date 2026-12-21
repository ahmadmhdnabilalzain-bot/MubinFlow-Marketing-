// mark-3d as a bake (LEDGER 4vy, parity unit U6): the client's own flat
// SVG mark is extruded at build time by tools/svg-to-3d.mjs (holes kept)
// into a glb of the build folder. The mount then becomes a turning
// stage of the web-b group (post-grade or atmos-hero), which shows the
// order's model; the page keeps the SVG as its no-script picture. The
// mark must be a file of the order and the model must fit a phone.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { svgToGlb } from '../svg-to-3d.mjs';

/** Bytes a phone loads for one model (the runtime's phone budget). */
export const PHONE_MODEL_MAX = 800_000;
/** A page shows one mark: the stage takes the first model it is given. */
export const MARK_MAX = 1;

const IMG = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/i;

/** Faults for a page that places more marks than the stage can show. */
export function markCountFaults(n) {
  return n > MARK_MAX ? [`the page places ${n} mark-3d blocks; `
    + `${MARK_MAX} is the most (the stage shows one model)`] : [];
}

/** { html, block, files, modelFile } or { faults }. */
export async function bakeMark({ props, m, dir, files, decode }) {
  const svgName = String(props.svg ?? '').replace(/^\//, '');
  if (!/\.svg$/i.test(svgName) || !files.includes(svgName)) {
    return { faults: [`mark-3d: "svg" must be an SVG file of this order; `
      + `"${props.svg}" is not one`] };
  }
  const img = IMG.exec(m.inner);
  const alt = decode(/\balt="([^"]+)"/i.exec(img?.[0] ?? '')?.[1] ?? '');
  if (!img || !files.includes(img[1].replace(/^\//, '')) || !alt) {
    return { faults: ['mark-3d: the fallback must hold the client\'s mark '
      + 'as <img src="an order file" alt="client words">'] };
  }
  const svg = fs.readFileSync(path.join(dir, svgName), 'utf8');
  let made;
  try {
    made = await svgToGlb(svg, { depth: props.depth, pose: props.pose });
  } catch (e) {
    if (e.name !== 'Refusal') throw e;
    return { faults: [`mark-3d: ${e.message}`] };
  }
  if (made.glb.length > PHONE_MODEL_MAX) return { faults: [`mark-3d: the `
    + `model is ${made.glb.length} bytes; a phone loads at most `
    + `${PHONE_MODEL_MAX}; simplify the mark`] };
  const name = `baked/mark-${crypto.createHash('sha256').update(
    [svg, props.depth, props.pose].join('|')).digest('hex').slice(0, 10)}`;
  fs.mkdirSync(path.join(dir, 'baked'), { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.glb`), made.glb);
  return { html: m.inner, block: props.stage, files: [`${name}.glb`],
    modelFile: `${name}.glb` };
}
