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
    bad: /\b(use|run|apply)\b[^.;]{0,30}\blip[- ]?sync (tool|model|pass)/i },
  { id: 'film-makers', says: 'film is made with Muse Video 2 or Happy Wan',
    bad: { test: (t) => /\b(generate|make|render)\b[^.;]{0,30}\b(with|in|on) /i
      .test(t) && [...OFF_LIST, /higgsfield/i].some((r) => r.test(t)) } },
  { id: 'remotion', says: 'Remotion is not used',
    bad: /\b(use|render (it )?with|build (it )?(in|with)) Remotion\b/i },
  { id: 'stock-video', says: 'no stock video',
    bad: /\b(use|add|buy|licen[cs]e)\b[^.;]{0,20}\bstock (video|footage)\b/i },
  // the answer here is that there is no such ban, so "never" is the fault
  { id: 'pure-black', says: 'pure black is not banned (5bb)', forbids: true,
    bad: /\b(never|avoid|banned?|no)\b[^.;]{0,20}\bpure black\b/i },
  // websites, his rules kept as they are (settled README)
  { id: 'third-font', says: 'two font families at most (4sh)',
    bad: new RegExp('\\b(add|use|load|pick)\\w*\\b[^.;]{0,30}\\bthird (font|'
      + 'typeface|face|family)\\b|\\bthree (font famil|typeface)', 'i') },
  { id: 'page-ceiling', says: 'no whole-page weight ceiling (5bb)',
    bad: /\bpages? (stays? )?(under|below|at most) [0-9.]+ ?MB\b/i },
  { id: 'neon', says: 'no neon (4sd)',
    bad: /\b(add|give|use|make|set)\w*\b[^.;]{0,30}\bneon\b/i },
  { id: 'care-plan', says: 'no care plan is sold or run by us (4qt, 4rz)',
    bad: new RegExp('(?<!client\'s own )\\bmonthly (care|maintenance)\\b|'
      + '\\b(offer|sell|include)\\w*\\b[^.;]{0,30}\\b(care|maintenance) '
      + '(plan|retainer|package)\\b', 'i') },
  { id: 'taken-access', says: 'we take no hosting or DNS access (4rz)',
    bad: new RegExp('\\b(gives?|ask for|take|needs?)\\b[^.;]{0,30}\\b'
      + '(hosting|DNS|registrar) (access|login)\\b', 'i') },
  { id: 'ready-made', says: 'no ready-made or template site (4tj)',
    bad: new RegExp('\\b(pick|choose|buy|install) (a )?ready[- ]made '
      + '(theme|template|site)', 'i') },
  { id: 'card-rows', says: 'no rows of equal or rounded cards (4jb)',
    bad: new RegExp('\\bcard grid with rounded\\b|\\b(lay|show|put|use|set)\\w*'
      + '\\b[^.;]{0,40}\\brows? of (equal|three) cards\\b', 'i') },
  { id: 'page-snap', says: 'no stepped page scroll (4sh item 103)',
    bad: /scroll-snap-type:\s*y\s+mandatory/i },
<<<<<<< HEAD
  { id: 'size-ceiling', says: 'no MB or KB ceiling: an aim only (4za, 5bb)',
    // a platform's own upload limit is its fact, not our ceiling
    bad: new RegExp('^(?=.*\\b(hero|loop|first (view|load)|page weight|glb|'
      + 'lazy scene|lottie)\\b).*\\b\\d[\\d.,]* ?(MB|KB)( gzip)? or less\\b',
    'i'), forbids: true },
  { id: 'target-floor', says: 'a phone target is 44 px or more, 48 for the '
    + 'main action', bad: new RegExp('\\b(never under|at least) 24( ?(by|x) '
    + '?24| CSS px)\\b', 'i'), forbids: true },
  { id: 'pick-final', says: 'the pick is final the moment it is made (4yc)',
    bad: /\bpick again\b/i },
  { id: 'concept-mark', says: 'concept pictures shown to a client carry the '
    + 'watermark until delivery (4kv)',
    bad: /\bpicture is never watermarked\b/i, forbids: true },
=======
  // the words family of the rule hunt (5bf, 4uf, 4ho, 4wn)
  { id: 'language-default', says: 'the client is asked every order; no '
    + 'language is assumed (5bf)', bad: new RegExp('\\b((in|keep|add|use) '
    + '(English|Arabic|both languages)( only)? by default|by default,? in '
    + '(English|Arabic|both)\\b|English unless (the )?(brief|client) '
    + 'asks)', 'i') },
  { id: 'campaign-offer', says: 'no email or WhatsApp campaign service '
    + '(4uf, 4ho)', bad: new RegExp('\\b(we (send|run|manage|offer|launch)'
    + '\\b[^.;]{0,30}\\b(e-?mail|whatsapp)( marketing)? (campaigns?|'
    + 'marketing|broadcasts?)|(e-?mail|whatsapp)\\b[^.;]{0,40}\\bcoming '
    + 'soon)\\b', 'i') },
  {
    id: 'both-built',
    says: 'only the languages the order chose are built (5bf)',
    bad: new RegExp('(?<![a-z] )\\b(build|write|make)\\b[^.;]{0,30}'
      + '\\bArabic (and|beside the) English\\b', 'i'),
  },
  { id: 'package-count', says: 'we sell 16 or 30 pieces a month (4wn)',
    bad: /\bwe sell\b[^.;]{0,40}\b(?!16\b|30\b)\d+ (pieces|posts)\b/i },
>>>>>>> 02b72154550fc3b00c548486410cc50acc9660ab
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
      held = `${held} ${part}`.trim();
      if (/[.!?;]$/.test(part)) {
        out.push({ line: from, text: held });
        held = '';
      }
    }
  });
  return held ? [...out, { line: from, text: held }] : out;
}

// a worked decision names what a junior would do wrong, on purpose
const WRONG_ON_PURPOSE = /^(- )?Junior:/;

/** Faults of one page: `file:line: id: the answer`. */
export function pageFaults(file, text) {
  return sentences(text).filter((s) => !WRONG_ON_PURPOSE.test(s.text))
    .flatMap((s) => HELD.filter((h) => h.bad.test(s.text)
      && (h.forbids || !NO.test(s.text))).map((h) => `${file}:${s.line}: `
      + `${h.id}: ${h.says}`));
}

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? pages(path.join(dir, e.name))
    : e.name.endsWith('.md') && e.name !== 'sources.md'
      ? [path.join(dir, e.name)] : []));

/** Every pack page against every held answer. */
export const packFaults = (root) => pages(path.join(root, 'skills'))
  .flatMap((f) => pageFaults(path.relative(root, f),
    fs.readFileSync(f, 'utf8')));
