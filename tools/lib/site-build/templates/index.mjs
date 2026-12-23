// The list of page designs the agents choose from.
import fs from 'node:fs';
import { designFaults } from './schema.mjs';

const DIR = new URL('designs/', import.meta.url);

export async function loadDesigns() {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.mjs')).sort();
  return Promise.all(files.map(async (f) => (await import(new URL(f, DIR)))
    .default));
}

/** The files that hold a design; a count without importing them. */
export const designCount = () => fs.readdirSync(DIR)
  .filter((f) => f.endsWith('.mjs')).length;

/** One entry an agent reads: trade, idea, when to use, when not, and
 * the parts it may change. */
export const templateGuide = (designs) => designs.map((d) => `- ${d.id} `
  + `(${d.trade}): ${d.name}. ${d.idea} Use when: ${d.why} Not when: ${
    d.not} Sections: ${d.sections.map((s) => s.layout).join(', ')}. `
  + `Scene: ${d.scene?.block ?? 'none'}. Direction: ${d.direction}. `
  + 'Change: words, palette, sections, scene, css.').join('\n');

export { designFaults };
