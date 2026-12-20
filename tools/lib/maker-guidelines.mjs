// Owner rule: everyone involved has the same guidelines. Every maker and
// the creative director hold the review bar (a door module), the design
// foundations and the studio catalogue. This names what one lacks.
import fs from 'node:fs';
import path from 'node:path';
import {
  MAKERS, MAKER_PACKS, REVIEW_PACKS, REVIEWERS,
} from '../build-agents.mjs';

export const BAR_MODULE = 'review-bar';
export const BAR_FILE = 'skills/creative-director/checklists/review-bar.md';
export const WHO = [...MAKERS, 'creative-director'];

const SKILL = /^\s+- "\.\.\/\.\.\/skills\/([^"]+)"/gm;
const skillsOf = (md) => [...md.matchAll(SKILL)].map((m) => m[1]);

// What `agentMd` and the door's module list lack of the shared set.
export function gapsOf(agentMd, modules) {
  const have = new Set(skillsOf(agentMd));
  const out = MAKER_PACKS.filter((p) => !have.has(p));
  const bar = modules.find((m) => m.id === BAR_MODULE);
  if (!bar || bar.roles !== '*' || !bar.files.includes(BAR_FILE)) {
    out.push(BAR_MODULE);
  }
  return out;
}

export function allGaps(root = '.') {
  const door = JSON.parse(fs.readFileSync(path.join(root,
    'org/model-door.json'), 'utf8'));
  const gaps = {};
  for (const a of WHO) {
    const md = fs.readFileSync(path.join(root, 'agents', a, 'agent.md'),
      'utf8');
    const g = gapsOf(md, door.modules);
    if (g.length) gaps[a] = g;
  }
  return gaps;
}

// The craft packs a reviewer (the director, the quality reviewer) lacks.
export function reviewerGaps(agentMd, id) {
  const have = new Set(skillsOf(agentMd));
  return REVIEW_PACKS.filter((p) => p !== id && !have.has(p));
}

export function allReviewerGaps(root = '.') {
  const gaps = {};
  for (const a of REVIEWERS) {
    const md = fs.readFileSync(path.join(root, 'agents', a, 'agent.md'),
      'utf8');
    const g = reviewerGaps(md, a);
    if (g.length) gaps[a] = g;
  }
  return gaps;
}
