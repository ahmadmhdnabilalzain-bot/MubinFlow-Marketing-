// A motion piece is a short story film (never one line on one template):
// 4 to 8 beats, each with a purpose, its words, what moves and why, and
// the drawn moment that carries it. The writer returns this as data;
// code paces it from the word count and refuses what cannot be read.
import { controlFaults, drawnFaults, figureFaults, idFaults }
  from './social-story-rules.mjs';
import { paceOf } from './social-story-pace.mjs';
import { artShape } from './social-art-story.mjs';
import { actionFaults, answerFaults } from './social-story-truth.mjs';

export const PURPOSES = ['hook', 'tension', 'turn', 'payoff', 'close'];
const LABEL = { hook: 'the hook', tension: 'the tension', turn: 'the turn',
  payoff: 'the payoff', close: 'the close' };

export const beatsOf = (motion) => motion?.story?.beats;
export const isStory = (w) => Array.isArray(beatsOf(w?.motion));

const NONE = 'a motion piece is a short story film, not one line on one '
  + 'template: give `motion` = {"story": {"beats": [...]}} with 4 to 8 '
  + 'beats (hook, tension, turn, payoff, close)';

export const words = (t) => String(t ?? '').split(/\s+/).filter((x) =>
  /[\p{L}\p{N}]/u.test(x)).length;

function arcFaults(beats) {
  const out = [];
  const ps = beats.map((b) => b?.purpose);
  beats.forEach((b, i) => {
    if (!PURPOSES.includes(b?.purpose)) out.push(`beat ${i + 1} has no `
      + `purpose: one of ${PURPOSES.join(', ')}`);
    if (!String(b?.moves ?? '').trim()) out.push(`beat ${i + 1}: say in `
      + '`moves` what moves on screen and why, in plain words');
    if (!words(b?.words)) out.push(`beat ${i + 1} has no words on screen`);
    else if (words(b.words) > 9) out.push(`beat ${i + 1}: ${words(b.words)}`
      + ' words in `words`; 9 at most, cut them');
  });
  if (out.length) return out;
  const at = ps.map((p) => PURPOSES.indexOf(p));
  if (at.some((x, i) => i && x < at[i - 1])) out.push('the beats run hook, '
    + 'tension, turn, payoff, close, in that order');
  for (const p of PURPOSES) if (!ps.includes(p)) out.push(
    `the story has no ${p} beat`);
  return out;
}

function varietyFaults(beats) {
  const out = [];
  const said = beats.map((b) => String(b.words).toLowerCase().trim());
  if (new Set(said).size < said.length) out.push('two beats say the same '
    + 'words: every beat moves the story on');
  const kinds = new Set(beats.map((b) => b.show?.kind)
    .filter((k) => k && k !== 'end'));
  if (kinds.size < 3) out.push('the film draws the same thing again and '
    + 'again: use at least three different `show.kind` before the close');
  if (beats[0]?.show?.kind === 'end') out.push('the hook is a moment of '
    + 'the audience\'s day, never the brand');
  if (beats.at(-1)?.show?.kind !== 'end') out.push('the close beat shows '
    + '`{"kind":"end"}`: the wordmark and the product');
  return out;
}

/** Why the story cannot be made, in words the writer can act on. `facts`
 * is the text of the order's facts, the only source of figures. */
export function storyFaults(motion, { facts = '' } = {}) {
  const beats = beatsOf(motion);
  if (!beats) return [NONE];
  // what the client approves is all that is made: no hidden step
  const beside = [...Object.keys(motion).filter((k) => k !== 'story'),
    ...Object.keys(motion.story).filter((k) => k !== 'beats')];
  if (beside.length) return [`a story film's motion holds the story's beats `
    + `alone: remove ${beside.join(', ')}`];
  if (beats.length < 4 || beats.length > 8) {
    return [`the story has ${beats.length} beats; it takes 4 to 8`];
  }
  const marks = controlFaults(beats);
  if (marks.length) return marks;
  const arc = arcFaults(beats);
  if (arc.length) return arc;
  const form = { art: artShape(motion.story) };
  const out = [...beats.flatMap((b, i) => drawnFaults(b.show, i + 1, form)),
    ...varietyFaults(beats), ...figureFaults(beats, facts),
    ...idFaults(beats), ...answerFaults(beats),
    ...actionFaults(beats, facts)];
  return out.length ? out : paceOf(beats).faults;
}

/** Every line a beat puts on screen, as a reader meets them. */
export function shownLines(b) {
  const s = b.show ?? {};
  const rows = {
    chat: () => [s.who, ...(s.messages ?? []).map((m) => m.text)],
    alerts: () => (s.cards ?? []).map((c) => [c.from, c.text]
      .filter(Boolean).join(': ') + (c.time ? ` (${c.time})` : '')),
    record: () => [s.title, ...(s.rows ?? []).map((r) =>
      `${r.label}: ${r.value}`), isArabic(s.title) ? '' : 'Example'],
    pile: () => [s.query, ...(s.items ?? [])],
    // the separate ones are seen before they fly together: both are read
    systems: () => [...(s.systems ?? []).map((x) =>
      [x.name, x.note].filter(Boolean).join(': ')),
      ...(s.one ? [s.one.name, ...(s.one.rows ?? []).map((r) =>
        `${r.label}: ${r.value}`)] : [])],
    app: () => [s.title, ...(s.items ?? [])],
    clock: () => [s.time, s.day],
    end: () => [END_MARK, s.line, s.action],
  }[s.kind]?.() ?? [];
  return [b.words, ...rows].map((x) => String(x ?? '')
    .replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const isArabic = (t) => /[\u0621-\u064A]/.test(String(t ?? ''));
/** The close also draws the brand itself: the script says so. */
const END_MARK = '(the brand\'s wordmark and name)';
const secs = (f) => Math.round(f / 3) / 10;

/** The script a client reads: the story in plain words, beat by beat. */
export function storyScript(motion) {
  const beats = beatsOf(motion);
  const pace = paceOf(beats);
  return [`Length: about ${Math.round(pace.frames / 30)} seconds`,
    'Voice: none', ...beats.flatMap((b, i) => [
      `Beat ${i + 1}, ${LABEL[b.purpose] ?? 'the story'} (${
        secs(pace.beats[i].frames)} seconds)`,
      `What happens: ${String(b.moves).replace(/\s+/g, ' ').trim()}`,
      ...shownLines(b).map((t) => `On-screen text: ${t}`)])];
}
