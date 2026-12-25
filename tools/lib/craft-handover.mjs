// The hand-over of picture and film knowledge by kind of work (LEDGER
// 4zi): whoever writes a picture prompt, edits a picture, writes a film
// shot or judges one is handed the sections org/craft-handover.json
// names for that work, then the page of the maker that renders, then,
// for people, casting, light, skin and the tells.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), '..', '..');

export const craftMap = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, 'org', 'craft-handover.json'), 'utf8'));

const level = (line) => /^(#{2,6}) /.exec(line)?.[1].length;

/** One section of a markdown file, heading line included; throws when
 * the heading is gone, so a renamed page is never handed over empty. */
export function sectionOf(text, heading, file) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => level(l)
    && l.replace(/^#+ /, '').trim() === heading);
  if (at < 0) throw new Error(`${file}: no section "${heading}"`);
  const end = lines.findIndex((l, i) => i > at && level(l)
    && level(l) <= level(lines[at]));
  return lines.slice(at, end < 0 ? undefined : end).join('\n').trim();
}

/** The maker's rows for a model name; an unknown maker is an error. */
export function makerRows(model, map = craftMap()) {
  const hit = map.makers.find(([re]) => new RegExp(re, 'i').test(model));
  if (!hit) throw new Error(`no maker page for the model "${model}"`);
  return hit[1];
}

function rowsOf(work, model, people, map, missing) {
  const rows = map.works[work];
  if (!rows) {
    missing.push(`no craft pages for the work "${work}"`);
    return [];
  }
  const maker = () => {
    try { return makerRows(model, map); } catch (e) {
      missing.push(e.message);
      return [];
    }
  };
  // a page written for one maker never reaches another's writers
  const fits = ([file]) => !map.notFor?.[file]
    || !new RegExp(map.notFor[file], 'i').test(model);
  const own = rows.flatMap((r) => r[0] === 'MAKER' ? maker() : [r])
    .filter(fits);
  if (!people) return own;
  return [...own, ...map.people[work.endsWith('judge') ? 'judge'
    : 'write']];
}

/** The mark that opens the hand-over: a test looks for it. */
export const markOf = (work, model) => `[CRAFT ${work} for ${model}]`;

/** One row's text, or null with why it is missing. */
function partOf(root, [file, ...heads], missing) {
  try {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    const body = heads.length ? heads.map((h) => sectionOf(text, h, file))
      .join('\n\n') : text.trim();
    if (!body) throw new Error(`${file} is empty`);
    return { file, body };
  } catch (e) {
    missing.push(e.code === 'ENOENT' ? `${file} is missing` : e.message);
    return null;
  }
}

// a judge is told a part is not there; no request goes into a prompt,
// and a maker is told nothing: the door fills the gap (4zo)
const short = (work, missing) => work.endsWith('judge') && missing.length
  ? `MISSING: ${missing.join('; ')}.\n` : '';

/** { files, text, missing } for one piece of work. A page that is not
 * there never stops an order (4zo): it is named in `missing`, which the
 * door fills and tools/craft-handover.test.mjs holds empty. */
export function craftFor({ work, model, people = false, root = ROOT }) {
  const map = craftMap(root);
  const made = model ?? map.defaultModel[work.split('-')[0]];
  const missing = [];
  const got = rowsOf(work, made, people, map, missing)
    .map((r) => partOf(root, r, missing)).filter(Boolean);
  return { files: [...new Set(got.map((x) => x.file))], missing,
    text: `${markOf(work, made)}\n` + short(work, missing)
    + 'How this work is done here. Obey it.\n\n' + got.map((x) =>
      `### from ${x.file}\n${x.body}`).join('\n\n') + '\n[END CRAFT]' };
}

// speech, effects and music share one work: sound
const WORK = { picture: 'picture', film: 'film', voice: 'sound',
  sound: 'sound' };

/** The work of a loop job, or null for a kind with no media craft.
 * `verb` is write, edit or judge. */
export function jobCraft(job, verb = 'write') {
  const kind = WORK[job.makerKind ?? job.kind];
  if (!kind) return null;
  const v = verb === 'write' && job.edit && kind === 'picture'
    ? 'edit' : verb;
  return craftFor({ work: `${kind}-${v}`, model: job.model,
    people: !!job.people && kind !== 'sound' });
}

/** Web design bans go to web work only (LEDGER 4zi). */
export const isWeb = (job) => /website|web-/.test(
  `${job.service ?? ''} ${job.premakeKind ?? ''}`);
