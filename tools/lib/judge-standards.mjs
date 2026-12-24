// Builds the generated skill skills/judge-standards (LEDGER 4ok, 4ol):
// what the judge scores a piece on, written out so that every agent who
// makes or reviews a visual piece reads it from its own skills, and the
// same text as docs/standards/judge-standards.md. Everything here is
// read from the contract, org/cd-rubric.json, the floor guidelines and
// org/visual-evidence.json; nothing is written by hand.
import { EYE_QUESTION } from './eye-question.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { filmIds } from './reference-index.mjs';

const c = await import('../../packages/contract/src/index.ts');
const g = await import(
  '../../packages/marketing/src/marketing/services/floor-guide-write.ts');

export const SKILL_DIR = 'skills/judge-standards';
export const DOC = 'docs/standards/judge-standards.md';
const WIDTH = 78;
// "ui-" is said "you", so it takes "a"
const a = (kind) => `${/^(?!ui)[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`;

/** Wraps a paragraph or a list item to the line limit. */
export function wrap(text) {
  const m = /^(\s*(?:[-*]|\d+\.)\s+)?(.*)$/s.exec(text);
  const lead = m[1] ?? '';
  const pad = ' '.repeat(lead.length);
  const lines = [];
  let line = lead;
  for (const w of m[2].split(/\s+/).filter(Boolean)) {
    if (line.trim() !== '' && (line + ' ' + w).length > WIDTH
      && line !== lead) { lines.push(line); line = pad + w; } else {
      line += (line === lead || line === pad ? '' : ' ') + w;
    }
  }
  lines.push(line);
  return lines.join('\n');
}
// Text between ``` fences is written as it is: the standards block is
// already wrapped by the contract, and is the text of the prompts.
function block(parts) {
  let fenced = false;
  return parts.map((p) => {
    if (p.startsWith('```') || p === '---') { fenced = !fenced; return p; }
    return fenced ? p : p.split('\n').map((l) => wrap(l)).join('\n');
  }).join('\n');
}

const evidenceOf = (root) => JSON.parse(fs.readFileSync(
  path.join(root, 'org/visual-evidence.json'), 'utf8')).entries;

/** One reference's line: its id, link and what is filed of it. */
function referenceLine(r, entry) {
  const have = [];
  const absent = [];
  for (const a of c.MARKETING_FLOOR_ASPECTS) {
    const v = entry?.aspects?.[a];
    if (Array.isArray(v?.pictures) && v.pictures.length > 0) have.push(a);
    else if (typeof v?.absent === 'string') absent.push(`${a} (${v.absent})`);
  }
  const seen = entry === undefined || entry.notSeen ? 'not seen: no picture '
    + 'is filed, so it is never described or scored as beaten'
    : `pictures filed for ${have.length ? have.join(', ') : 'no aspect'}`
    + (absent.length ? `; absent: ${absent.join('; ')}` : '');
  return `- ${r.id} (${r.group}): ${r.url}; ${seen}.`;
}

/** The reference notes, grouped by the sector each entry names (LEDGER
 * 4pg): a maker reads its job's sector and no other. An entry that
 * names none is refused, never filed under a general group. */
function referenceNotes(ev) {
  const line = (r) => referenceLine(r, ev.find((e) => e.id === r.id));
  // category rival accounts are evidence, not references: they are
  // judged by their own file, so only a reference needs a sector
  const refIds = new Set(c.MARKETING_REFERENCES.map((r) => r.id));
  const bare = ev.filter((e) => refIds.has(e.id) && !e.retired
    && (!Array.isArray(e.sectors) || e.sectors.length === 0))
    .map((e) => e.id);
  if (bare.length > 0) {
    throw new Error(`reference notes: no sectors on ${bare.join(', ')}`);
  }
  const head = ['# Reference notes', '',
    'The references the judge scores a piece beside, by sector, with '
    + 'what is filed of each (org/visual-evidence.json). Open the '
    + 'reference sites themselves to study them; an aspect with no '
    + 'picture filed is studied from the live site or written as not '
    + 'seen. A reference not seen is never described from memory. Read '
    + 'your job\'s sector and, for video, the owner films.', ''];
  const films = c.MARKETING_REFERENCES.filter((r) => filmIds.has(r.id));
  const sited = c.MARKETING_REFERENCES.filter((r) => !filmIds.has(r.id));
  const of = (r) => ev.find((e) => e.id === r.id)?.sectors ?? [];
  const names = [...new Set(sited.flatMap(of))].sort();
  // an owner film is no sector: it is the video floor of every order
  const filmPart = films.length === 0 ? [] : ['## Owner films: video '
    + 'floor for every order', '', ...films.map((r) => `- ${r.id} `
    + `(${r.group}): ${r.url}; an owner film, studied through its motion `
    + 'note, never described from memory.'), ''];
  return block([...head, ...names.flatMap((n) => [`## ${n}`, '',
    ...sited.filter((r) => of(r).includes(n)).map(line), '']),
  ...filmPart]) + '\n';
}

function cdSection(kind) {
  const aspects = c.marketingCdAspectsOf(kind);
  if (aspects.length === 0) return [];
  const w = c.marketingCdWeights(kind, true);
  return ['## The creative director\'s rubric', '',
    `${a(kind).replace(/^a/, 'A')} passes only at ${c.MARKETING_CD_PASS} `
    + 'or more out of 100 '
    + 'after deductions, on top of beating the references. Weights, with '
    + 'proof counted:', '',
    ...aspects.map((a) => `- ${a} (${w[a]}): ${c.MARKETING_CD_DEFINITIONS[a]}`),
    '', 'Without a real result in the brief, proof is not applicable and '
    + 'its weight goes to the others, never zero.', '',
    'Deductions, in points off the total: '
    + Object.entries(c.MARKETING_CD_DEDUCTIONS).map(([k, v]) =>
      `${k} ${v}`).join(', ') + '. Buzzwords, passive calls to action '
    + 'and focal points are counted by code and cannot be disputed. '
    + (['page', 'card-page'].includes(kind)
      ? 'A website headline aims at 2 to 4 words; no word count alone '
        + 'refuses it. '
      : `A headline of ${c.MARKETING_CD_HEADLINE_FAIL} words or more `
        + 'fails. ')
    + 'Every verdict gives a critique per aspect, the score math and '
    + 'three notes (concept, copy, art direction).', ''];
}

/** "an ad", "an email", "a page". */

function standardsFile(kind, guidelines, ev) {
  // a reference retired for want of a sector is left out (LEDGER 4pg)
  const refs = c.marketingReferencesOf(kind, undefined, { entries: ev })
    .map((r) => r.id);
  const sectors = [...new Set(ev.filter((e) => refs.includes(e.id))
    .flatMap((e) => e.sectors ?? []))].sort();
  const text = block([`# Standards for ${a(kind)}`, '',
    'Generated by tools/gen-judge-standards.mjs; do not edit. The judge '
    + 'scores a piece on exactly this, and the same text is in its task.',
    '', '```text', c.marketingStandardsBlock({ kind, guidelines }), '```',
    '', ...cdSection(kind).map((l) => l), '## Reference sites', '',
    `${refs.length} references are judged beside ${a(kind)}, in `
    + `${sectors.length} sector${sectors.length === 1 ? '' : 's'}`
    + `${sectors.length ? ` (${sectors.join(', ')})` : ''}. `
    + 'Read only your job\'s sector in the [reference notes]'
    + '(reference-notes.md), and for video the owner films; every '
    + 'reference there is studied, never a favourite few.', '']);
  return text;
}

/** Every file of the skill, by name, as text. */
export function buildJudgeStandards(root = '.') {
  const all = g.marketingLoadFloorGuidelines(path.resolve(root));
  const general = all.general.map((x) => ({ id: x.id,
    sentence: x.sentence }));
  const files = {};
  const kinds = c.MARKETING_FLOOR_PIECE_KINDS;
  for (const kind of kinds) {
    files[`standards-${kind}.md`] = standardsFile(kind, general,
      evidenceOf(root)) + '\n';
  }
  const ev = evidenceOf(root);
  files['reference-notes.md'] = referenceNotes(ev);
  const sectors = all.sectors.map((s) => [`## ${s.sector}`, '',
    ...s.guidelines.map((x) => `- ${x.id}: ${x.sentence}`), '']).flat();
  files['guidelines.md'] = block(['# Floor guidelines', '',
    'Each guideline is met or not met, and the judge marks every one. The '
    + 'craft guidelines apply to every piece; a sector\'s own apply '
    + 'to a business in that sector.', '', '## Craft, every piece', '',
  ...all.general.map((x) => `- ${x.id}: ${x.sentence}`), '', ...sectors])
    + '\n';
  files['SKILL.md'] = `${skillFile(kinds).trimEnd()}\n\n## First of all\n\n`
    + `${wrap(EYE_QUESTION)}\n`;
  return files;
}

function skillFile(kinds) {
  return block(['---', 'name: judge-standards',
    'description: >-',
    '  What the judge scores a visual piece on, written out for every',
    '  agent that makes or reviews one: the aspects and their definitions',
    '  for each kind of piece, the creative director\'s rubric and',
    '  deductions, the floor guidelines, the picture-fit rule and the',
    '  reference sites with their notes. Generated; read it before you',
    '  make or review a page, post, story, ad, logo, kit, email or report.',
    '---', '', '# Judge standards (generated)', '',
    'The judge and you work from the same knowledge: the same packs, the '
    + 'same standards, the same references. The only difference is that '
    + 'the judge is on the Opus seat (LEDGER 4ol). Work to this from the '
    + 'first draft; do not wait to be judged.', '',
    '## Files', '',
    ...kinds.map((k) => `- [${k}](standards-${k}.md): aspects, rubric, `
      + 'references'),
    '- [floor guidelines](guidelines.md): every guideline, met or not met',
    '- [reference notes](reference-notes.md): the sites, and what is '
    + 'filed of each', '']) + '\n';
}

/** The doc under docs/standards: every file, in one. */
export function buildDoc(files) {
  const order = Object.keys(files).filter((f) => f !== 'SKILL.md').sort();
  return ['# Judge standards', '',
    'Generated by tools/gen-judge-standards.mjs from the same source as',
    'skills/judge-standards. Do not edit: run `npm run gen`.', '',
    ...order.flatMap((f) => [files[f].replace(/^# /m, '## '), ''])]
    .join('\n').replace(/\n{3,}/g, '\n\n');
}
