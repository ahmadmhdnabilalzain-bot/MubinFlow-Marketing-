// Pack lines that say otherwise than a settled answer (LEDGER 5az;
// org/settled). Only answers whose contradiction has a plain wording are
// held here; a contradiction in other words is for a meaning check.
import fs from 'node:fs';
import path from 'node:path';
import { OFF_LIST } from './gen-models.mjs';

// A sentence that forbids the thing agrees with the answer.
const NO = new RegExp('\\b(no|not|never|nothing|without|don\'?t|refused?|'
  + 'banned|avoid|instead of|rather than|nor)\\b', 'i');

export const HELD = [
  { id: 'film-model-choice', says: 'the model is chosen per shot from kept '
    + 'results (5av)', bad: new RegExp('\\b(Muse( Video)?( 2(\\.0)?)?|Happy '
    + 'Wan) (is )?for (UGC|talking|live action|cinematic|sport|dance|'
    + 'physics)\\b', 'i') },
  { id: 'film-4k', says: 'films are 1080p or 720p, never 4K (5ay)',
    bad: /\b(export|deliver|master)\w*\b[^.;]{0,30}\b(4K|2160p)\b/i },
  { id: 'lip-sync', says: 'no lip-sync tool moves a mouth on a clip',
    exams: true, bad: new RegExp('\\b(use|run|apply|ask for|re-?do)\\b'
      + '[^.;]{0,30}\\blip[- ]?sync (tool|model|pass(es)?)\\b|'
      + '\\blip[- ]?sync (pass(es)?|'
      + 'before|after)\\b|\\bre-?run (the )?lip[- ]?sync\\b|\\blipsync studio'
      + '\\b|\\bsync on existing footage\\b|'
      + '\\blip[- ]?sync is switched on\\b', 'i') },
  { id: 'film-makers', says: 'film is made with Muse Video 2 or Happy Wan',
    bad: { test: (t) => /\b(generate|make|render)\b[^.;]{0,30}\b(with|in|on) /i
      .test(t) && [...OFF_LIST, /higgsfield/i].some((r) => r.test(t)) } },
  { id: 'remotion', says: 'Remotion is not used',
    bad: /\b(use|render (it )?with|build (it )?(in|with)) Remotion\b/i },
  { id: 'stock-video', says: 'no stock video',
    bad: /\b(use|add|buy|licen[cs]e)\b[^.;]{0,20}\bstock (video|footage)\b/i },
  { id: 'stock-element', says: 'no stock or free-library picture or clip '
    + '(4sd)', exams: true, bad: new RegExp('\\b(add|buy|licen[cs]e|download|'
      + 'price)\\b[^.;]{0,30}\\bstock (clip|photo|picture|image|aerial|'
      + 'element|plate)s?\\b|\\bstock[ ,:-]+licensed\\b|'
      + '\\b(use|add|take)\\b[^.;]{0,20}\\bfree stock\\b', 'i') },
  { id: 'low-fps', says: 'motion shows 30 to 60 new frames; film 24 (5ai)',
    exams: true, bad: new RegExp('\\b(animate\\w*|render|export|loop|deliver|'
      + 'make|draw)\\b[^.;]{0,50}\\b(8|9|10|12|15|18)( to (10|12|15))? ?(fps|'
      + 'frames? (a|per) second)\\b|\\b(8|9|10|12|15) drawings a second\\b|'
      + '\\bon twos\\b', 'i') },
  { id: '4k-on-request', says: 'no written ask opens 4K (5ay, 4wf)',
    exams: true, forbids: true, bad: new RegExp('\\b4K\\b[^.;]{0,50}'
      + '\\b(asks?( for it)? in writing|'
      + 'written (brief|ask|request))\\b', 'i') },
  { id: 'copy-reference', says: 'a reference is studied, never copied (4pk)',
    bad: /\b(start from|reuse)\b[^.;]{0,50}\b(original|full) prompt\b/i },
  { id: 'neon-look', says: 'a neon look is banned (4sd)',
    bad: /\b(use|add|build|make|give|choose|offer)\b[^.;]{0,40}\bneon\b/i },
  { id: 'generated-music', says: 'no generated music in a client piece yet',
    exams: true, bad: new RegExp(
      '^(?!.*\\bonly (when|after)\\b).*'
      + '\\b(offer|use|add|make|suggest|propose)\\b'
      + '[^.;]{0,40}\\bgenerated (music|song|track|bed)\\b', 'i') },
  // the answer here is that there is no such ban, so "never" is the fault
  { id: 'pure-black', says: 'pure black is not banned (5bb)', forbids: true,
    bad: /\b(never|avoid|banned?|no)\b[^.;]{0,20}\bpure black\b/i },
];

/** Sentences of a page, each with the line it starts on. */
function sentences(text) {
  const out = [];
  let held = '', from = 1;
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || /^\s*([-*|#]|\d+\.)/.test(line)) {
      if (held) out.push({ line: from, text: held });
      held = '';
    }
    for (const part of line.split(/(?<=[.!?;])\s+/)) {
      if (!held) from = i + 1;
      held = `${held} ${part}`.replace(/\s+/g, ' ')
        .trim();
      if (/[.!?;]$/.test(part)) {
        out.push({ line: from, text: held });
        held = '';
      }
    }
  });
  return held ? [...out, { line: from, text: held }] : out;
}

// a worked decision names what a junior would do wrong, on purpose; a taste
// study names its weak version; a rubric scores the wrong answer 0 or 1
const WRONG_ON_PURPOSE = /^(- )?(Junior|[01]):|\b(cheap(er)?|weak) version\b/;

/** Faults of one page: `file:line: id: the answer`. */
export function pageFaults(file, text, held = HELD) {
  return sentences(text).filter((s) => !WRONG_ON_PURPOSE.test(s.text))
    .flatMap((s) => held.filter((h) => h.bad.test(s.text)
      && (h.forbids || !NO.test(s.text))).map((h) => `${file}:${s.line}: `
      + `${h.id}: ${h.says}`));
}

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? pages(path.join(dir, e.name))
    : e.name.endsWith('.md') && e.name !== 'sources.md'
      ? [path.join(dir, e.name)] : []));

const faultsIn = (root, dir, held) => pages(path.join(root, dir))
  .flatMap((f) => pageFaults(path.relative(root, f),
    fs.readFileSync(f, 'utf8'), held));

/** Every pack page against every held answer; exams against those marked. */
export const packFaults = (root) => [
  ...faultsIn(root, 'skills', HELD),
  ...faultsIn(root, 'evals', HELD.filter((h) => h.exams)),
];
