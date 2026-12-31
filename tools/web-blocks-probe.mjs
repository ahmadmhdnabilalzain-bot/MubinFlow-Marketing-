#!/usr/bin/env node
// Reads every listed web block and checks it against the code: the
// mount named is a function that the package exports, every web-b
// folder and every named package has a descriptor, and the schemas
// are usable. Prints one JSON object { blocks, problems }.
// Run with the tsx loader: node --import tsx tools/web-blocks-probe.mjs
import fs from 'node:fs';
import { collect } from './gen-web-blocks.mjs';

const RT = 'packages/site-runtime';
const check = await import(`../${RT}/src/web-blocks.ts`);
const blocks = await collect();
const problems = [];

// Packages the catalogue must list (R1 brief), and why the rest are not.
export const LISTED = ['layer-stack', 'shader-library', 'shader-extra',
  'fx-distort', 'fx-blur-lens', 'effects-stylise', 'video-fx',
  'depth-relight', 'particle-form', 'text-presets', 'sdf-solids',
  'ui-motion', 'ui-micro', 'env-scenes', 'cloth-layer', 'mockup-screen',
  'scene-events', 'embed-targets'];
// Named by a cap-*.txt but not a block a page places: scene-sequence is
// video, shader-author is a model step that writes shaders, asset-pipe,
// edit and brand-kit are build tools.
export const NOT_BLOCKS = ['scene-sequence', 'shader-author', 'asset-pipe',
  'edit', 'brand-kit'];

const seen = new Set();
for (const d of blocks) {
  if (seen.has(d.id)) problems.push(`${d.id}: id used twice`);
  seen.add(d.id);
  for (const p of check.checkDescriptor(d)) problems.push(p);
}

const exported = async (spec) => {
  const m = await import(`../${spec}`);
  return m;
};

// web-b: every folder has a descriptor whose mount the folder exports.
const folders = fs.readdirSync(`${RT}/src/web-b`, { withFileTypes: true })
  .filter((e) => e.isDirectory()).map((e) => e.name).sort();
const folderMounts = {};
for (const f of folders) {
  const m = await exported(`${RT}/src/web-b/${f}/index.ts`);
  folderMounts[f] = blocks.filter((d) => d.package.endsWith('site-runtime')
    && typeof m[d.mount] === 'function').map((d) => d.id);
  if (!folderMounts[f].length) problems.push(`web-b/${f}: no descriptor`);
}
// fx: each folder with an index lists a block whose mount it exports,
// unless the bans or the size cap keep it out (FX_HELD_OUT).
const { FX_HELD_OUT } = await import('./lib/web-runtime/registry.mjs');
const fxFolders = fs.readdirSync(`${RT}/src/fx`, { withFileTypes: true })
  .filter((e) => e.isDirectory()
    && fs.existsSync(`${RT}/src/fx/${e.name}/index.ts`))
  .map((e) => e.name).sort();
for (const f of fxFolders) {
  const m = await exported(`${RT}/src/fx/${f}/index.ts`);
  folderMounts[`fx/${f}`] = blocks.filter((d) =>
    d.package.endsWith('site-runtime') && typeof m[d.mount] === 'function')
    .map((d) => d.id);
  if (!folderMounts[`fx/${f}`].length && !FX_HELD_OUT[f]) {
    problems.push(`fx/${f}: no descriptor and not held out`);
  }
}
// scroll: the scroll blocks' mounts are functions of src/scroll/index.ts.
const sm = await exported(`${RT}/src/scroll/index.ts`);
folderMounts.scroll = blocks.filter((d) => d.package.endsWith(
  'site-runtime') && typeof sm[d.mount] === 'function').map((d) => d.id);
for (const d of blocks.filter((b) => b.package.endsWith('site-runtime'))) {
  if (!Object.values(folderMounts).some((l) => l.includes(d.id))) {
    problems.push(`${d.id}: mount ${d.mount} is not exported by a folder`);
  }
}

// sections: the code is the assembler's own adapter; the file registered
// for the block must export the mount it names.
const { ADAPTERS } = await import('./lib/web-runtime/registry.mjs');
for (const d of blocks.filter((b) => b.package === 'tools/web-runtime')) {
  const [file, name] = ADAPTERS[d.id] ?? [];
  const m = file ? await exported(`tools/lib/web-runtime/${file}`) : {};
  if (name !== d.mount || typeof m[d.mount] !== 'function') {
    problems.push(`${d.id}: ${d.mount} is not the registered adapter`);
  }
}

// web-a: each package lists a block and exports every mount it names.
for (const p of LISTED) {
  const own = blocks.filter((d) => d.package.endsWith(`marketing-${p}`));
  if (!own.length) problems.push(`${p}: no descriptor`);
  const m = await exported(`packages/${p}/src/index.ts`);
  if (!Array.isArray(m.WEB_BLOCKS)) problems.push(`${p}: no WEB_BLOCKS`);
  for (const d of own) {
    if (typeof m[d.mount] !== 'function') {
      problems.push(`${d.id}: ${d.mount} is not an exported function`);
    }
  }
}
// The one block that lives in shader-library but is not a shader family.
const ps = await exported('packages/effects-stylise/src/index.ts');
const sty = blocks.find((d) => d.id === 'stylise-picture');
const want = JSON.stringify(sty?.props.properties.effect.enum);
if (want !== JSON.stringify([...ps.STYLISE_IDS])) {
  problems.push('stylise-picture: effects do not match STYLISE_IDS');
}
const idx = await exported(`${RT}/src/index.ts`);
if (!Array.isArray(idx.WEB_BLOCKS)) problems.push('site-runtime: no list');
if (typeof idx.webBHls?.mountHls !== 'function') {
  problems.push('site-runtime: webBHls is not exported from index.ts');
}

// cm-b-wire: every web-b folder is exported from the package index.
const src = fs.readFileSync(`${RT}/src/index.ts`, 'utf8');
for (const f of folders) {
  if (!src.includes(`"./web-b/${f}"`)) {
    problems.push(`web-b/${f}: not exported from src/index.ts`);
  }
}
const readme = fs.readFileSync(`${RT}/README.md`, 'utf8');
for (const f of folders) {
  if (!readme.includes(`web-b/${f}`)) {
    problems.push(`web-b/${f}: no line in the README`);
  }
}

console.log(JSON.stringify({ blocks: blocks.length, folders, problems }));
