// Cases of the layout step (design per order), run under tsx by
// social-layout.test.mjs; prints one JSON line.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeLayout, usesLayout } from './social-layout.mjs';
import { designerAgent } from './social-layout-agent.mjs';
import { standInDoc } from './social-layout-standin.mjs';
import { standInPng } from './social-pictures.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { scratchFolder } from './scratch-folder.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lay-'));
const copy = (en, ar) => ({ en: { headline: en }, ar: { headline: ar } });
const post = { kind: 'post', picture: 'a calm desk', design: {
  copy: copy('One clear idea', 'فكرة واحدة واضحة') } };
const brand = { name: 'Sample', colours: { ground: '#10151c',
  ink: '#f4f6f8', accent: '#f7c948' } };
const run = async (w, designer, dir = tmp(), extra = {}) => {
  const r = await makeLayout({ id: 'p1', w, art: standInPng(512), dir,
    brand, business: 'Sample',
    brief: { business: 'Sample', languages: ['en', 'ar'] },
    designer,
    ...extra });
  return { ...r, dir };
};
const designer = (...answers) => {
  const calls = [];
  return { calls, design: async (a) => {
    calls.push(a);
    return answers[Math.min(calls.length, answers.length) - 1];
  } };
};

const good = JSON.stringify(standInDoc(1));
const bad = JSON.stringify({ v: 1, frames: [] });
const slides = { ...post, kind: 'carousel', design: { ...post.design,
  slides: [copy('Then this', 'ثم هذا'), copy('The end', 'النهاية')] } };

const a = designer(good);
const first = await run(post, a.design);
const again = await run(post, a.design, first.dir);
const b = designer('not json', bad, good);
const repaired = await run(post, b.design);
const c = designer(bad);
const gaveUp = await run(post, c.design);
const deck = await run(slides, designer(JSON.stringify(standInDoc(3)))
  .design);

const asked = [];
const fake = async (x) => { asked.push(x); return { text: good,
  model: x.model }; };
const held = await designerAgent(fake, { config: loopConfig(),
  folder: scratchFolder() })({ task: 't', files: [], first: true })
  .then(() => 'ran', (e) => e.message);
const direct = await designerAgent(fake, { config: loopConfig() })({
  task: 't', files: [], first: false });

console.log(JSON.stringify({ first, again: a.calls.length,
  againFiles: again.files, repaired, repairs: b.calls.length,
  told: b.calls[2]?.task ?? '', gaveUp, deck,
  held, heldCalls: asked.map((x) => x.step), direct: direct.length > 0,
  layout: [usesLayout(post), usesLayout({ ...post, design: {
    ...post.design, family: 'poster' } })] }));
