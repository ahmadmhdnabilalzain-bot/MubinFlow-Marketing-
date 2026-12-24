// The eye review of a whole-site build's folder (5co, gate-rounds.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from '../claude-ask.mjs';
import { reviewSite } from './site.mjs';

const filesOf = (dir) => fs.readdirSync(dir, { recursive: true })
  .map(String).filter((p) => fs.statSync(path.join(dir, p)).isFile())
  .map((p) => ({ path: p.split(path.sep).join('/'),
    bytes: fs.readFileSync(path.join(dir, p)) }));

/** `d.siteLook` replaces the review (tests); else the build's seat. */
export async function reviewBuilt(dir, d) {
  const review = d.siteLook ?? ((files) => reviewSite(files, {
    ask: d.eyeAsk ?? claudeAsk, model: d.eyeModel }));
  return review(filesOf(dir));
}
