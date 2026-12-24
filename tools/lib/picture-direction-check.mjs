// What holds a filed picture direction (LEDGER 5ck), read by the director
// and by the usage gateway alike: the idea, why the customer stops, the
// ordinary version and how ours differs, the takes, and the moves taken
// from studies that were opened whole. Structure and provenance only:
// whether the idea is good is judged by an agent reading it (5br).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { reasonFaults } from './picture-reason-check.mjs';
import { barRoot } from './sector-bar.mjs';

export const ASPECTS = ['light', 'lens', 'distance', 'moment', 'colour',
  'leftOut'];
export const OPENED = [2, 4];
/** The kinds of maker call that buy a picture. */
/** The studies' one rule for a stand-in seat (studies-choice.mjs): a test
 * that passes its own `ask` and no `direct` asks no director. */
export const directs = (d) => !d.ask || Boolean(d.direct);

export const PICTURE_KINDS = new Set(['picture', 'picture-edit']);

// read from the files themselves: the gateway loads this, so it may not
// import the whole study index (which reaches back to the gate rules)
const STUDIES = 'skills/taste/library/websites';
export const studies = (root = barRoot()) => new Map(fs.readdirSync(
  path.join(root, STUDIES))
  .filter((f) => f.endsWith('.md') && f !== 'index.md').sort()
  .map((f) => [f.slice(0, -3), fs.readFileSync(path.join(root, STUDIES, f),
    'utf8').trim()]));

export const studySha = (body) => crypto.createHash('sha256')
  .update(body).digest('hex');

const said = (v) => typeof v === 'string' && v.trim().length >= 12;

function takeFaults(d) {
  const takes = Array.isArray(d.takes) ? d.takes : [];
  const out = [];
  if (takes.length < (d.leading ? 2 : 1)) {
    out.push(d.leading ? 'a leading picture needs two takes'
      : 'the direction holds no take');
  }
  for (const t of takes) {
    if (!said(t?.idea)) out.push('a take has no idea');
  }
  const ideas = takes.map((t) => String(t?.idea).replace(/\W+/g, ' ')
    .trim().toLowerCase());
  if (new Set(ideas).size < ideas.length) {
    out.push('two takes hold the same idea');
  }
  return out;
}

function studyFaults(d, filed) {
  const opened = Array.isArray(d.opened) ? d.opened : [];
  const ids = new Set(opened.map((o) => o?.id));
  const out = [];
  if (ids.size < OPENED[0] || ids.size > OPENED[1]) {
    out.push(`open ${OPENED[0]} to ${OPENED[1]} different studies`);
  }
  for (const o of opened) {
    if (!filed.has(o?.id)) out.push(`"${o?.id}" is not a filed study`);
    else if (o.sha !== studySha(filed.get(o.id))) {
      out.push(`${o.id}: it was not opened as it stands`);
    }
  }
  const used = new Set();
  for (const a of ASPECTS) {
    const m = d.moves?.[a];
    if (!said(m?.move)) out.push(`say the exact move for ${a}`);
    else if (!ids.has(m.study)) {
      out.push(`${a}: the study "${m.study}" was not opened`);
    } else used.add(m.study);
  }
  if (used.size < 2) out.push('take moves from at least two studies');
  return out;
}

/** Why the direction does not stand; [] when it does. */
export function directionShapeFaults(d, filed = studies()) {
  const out = ['idea', 'why', 'ordinary', 'differs']
    .filter((k) => !said(d?.[k])).map((k) => `the direction lacks "${k}"`);
  return [...out, ...takeFaults(d ?? {}), ...studyFaults(d ?? {}, filed)];
}

/** Why the gateway refuses a picture on this direction: none filed, one
 * that does not stand, or one no answered call of this job wrote. */
export function directionFaults(direction, lines) {
  if (!direction) {
    return ['the picture has no filed direction naming opened studies '
      + '(5ck)'];
  }
  const answered = (id) => lines.some((l) => l.callId === id
    && l.outcome === 'ok');
  const calls = Array.isArray(direction.calls) ? direction.calls : [];
  return [...reasonFaults(direction.reason, lines),
    ...directionShapeFaults(direction),
    ...(calls.length >= 2 && calls.every(answered) ? []
      : ['the direction was not written by answered calls of this job'])];
}
