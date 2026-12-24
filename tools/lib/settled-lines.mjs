// Pack lines that say otherwise than a settled answer (LEDGER 5az;
// org/settled). Only answers whose contradiction has a plain wording are
// held here; a contradiction in other words is for a meaning check.
import fs from 'node:fs';
import path from 'node:path';
import { OFF_LIST } from './gen-models.mjs';

// A sentence that forbids the thing agrees with the answer.
const NO = new RegExp('\\b(no|not|never|nothing|without|don\'?t|refused?|'
  + 'banned|avoid|instead of|rather than|nor)\\b', 'i');

// the moment past which the client is asked nothing, and ways of asking
const LATE = '(?:(?:after|once|following) (?:the |a |their )?'
  + '(?:client(?:\'s)? )?(?:has )?(?:payment|paying|paid|pays?|'
  + 'pick(?:s|ed)?|cho(?:ice|oses?|sen)|interview(?: has)? '
  + '(?:closes|closed|ends|ended)|(?:direction|concept) is '
  + '(?:chosen|picked)|(?:build|work|production) (?:starts|has started|'
  + 'has begun|begins))|(?:during|in) (?:production|the build))';
const ASKING = '(?:(?:ask|chase|survey|question|quiz|poll)(?:s|ing)?|write '
  + 'back to|check with|confirm with|go back to)\\b[^.;]{0,30}?\\b(?:the '
  + 'client|them)\\b(?![^.;]{0,40}\\b(?:yes|approv\\w+|pay\\w*)\\b)';
const LATE_QUESTION = new RegExp(`\\b${LATE}\\b[^.]{0,90}\\b${ASKING}|`
  + `\\b${ASKING}[^.;]{0,90}\\b${LATE}\\b`, 'i');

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
  // forbids: a "not at cost" later in the sentence must not excuse it
  { id: 'no-shoot', says: 'we arrange no shoot or creator (4so)',
    forbids: true, bad: new RegExp('\\b(the agency|we) (can |will )?'
      + '(arrange|book|hire)s?\\b(?![^.;]{0,15}\\b(no|none)\\b)'
      + '[^.;]{0,15}\\b(shoot|creator|photographer|videographer)', 'i') },
  { id: 'own-account', says: 'screenshots, never an account (5by)',
    bad: new RegExp('\\buse the product yourself\\b|\\b(ask for|send us|'
      + 'give us)\\b[^.;]{0,20}\\b(demo|test) account\\b', 'i') },
  { id: 'our-price', says: 'no page states a price figure (5ca)',
    forbids: true, bad: new RegExp('\\bpackage ?[12]?\\b[^.;|]{0,30}'
      + '\\bAED ?[58],000\\b|\\bAED ?5,000\\b[^.;|]{0,20}\\b(16 pieces|'
      + 'and\\s+(AED ?)?8,000)\\b|\\btwo (content |social )?package prices',
      'i') },
  { id: 'late-question', says: 'after payment or the pick the client is asked '
    + 'nothing but a yes or a payment (5bu)', bad: LATE_QUESTION },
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
