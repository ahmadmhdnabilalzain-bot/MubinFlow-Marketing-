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

function rowsOf(work, model, people, map) {
  const rows = map.works[work];
  if (!rows) throw new Error(`no craft pages for the work "${work}"`);
  const own = rows.flatMap((r) => r[0] === 'MAKER'
    ? makerRows(model, map) : [r]);
  if (!people) return own;
  return [...own, ...map.people[work.endsWith('judge') ? 'judge'
    : 'write']];
}

/** The mark that opens the hand-over: a test looks for it. */
export const markOf = (work, model) => `[CRAFT ${work} for ${model}]`;

/** { files, text } for one piece of work. */
export function craftFor({ work, model, people = false, root = ROOT }) {
  const map = craftMap(root);
  const made = model ?? map.defaultModel[work.split('-')[0]];
  const files = [];
  const parts = rowsOf(work, made, people, map).map(([file, ...heads]) => {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    files.push(file);
    const body = heads.length ? heads.map((h) => sectionOf(text, h, file))
      .join('\n\n') : text.trim();
    return `### from ${file}\n${body}`;
  });
  return { files: [...new Set(files)], text: `${markOf(work, made)}\n`
    + 'How this work is done here. Obey it.\n\n' + parts.join('\n\n')
    + '\n[END CRAFT]' };
}

const WORK = { picture: 'picture', film: 'film' };

/** The work of a loop job, or null for a kind with no picture craft.
 * `verb` is write, edit or judge. */
export function jobCraft(job, verb = 'write') {
  const kind = WORK[job.kind];
  if (!kind) return null;
  const v = verb === 'write' && job.edit && kind === 'picture'
    ? 'edit' : verb;
  return craftFor({ work: `${kind}-${v}`, model: job.model,
    people: !!job.people });
}

/** Web design bans go to web work only (LEDGER 4zi). */
export const isWeb = (job) => /website|web-/.test(
  `${job.service ?? ''} ${job.premakeKind ?? ''}`);
