// What a story film's drawn moments may hold: the fields of each kind,
// no figure the order's facts do not give, and no template name.
import { words } from './social-story.mjs';

const list = (x) => (Array.isArray(x) ? x : []);
const bad = (cond, say) => (cond ? [say] : []);

const items = (rows, n, max, what, of) => [
  ...bad(!rows.length || rows.length > n, `${what}: 1 to ${n} of them`),
  ...rows.flatMap((r) => bad(!words(of(r)) || words(of(r)) > max,
    `${what} "${of(r) ?? ''}": 1 to ${max} words`))];

const KINDS = {
  words: () => [],
  picture: () => [],
  end: () => [],
  chat: (s) => [...bad(!words(s.who), '`who`: the sender, a role'),
    ...items(list(s.messages), 3, 9, 'messages', (m) => m?.text),
    ...bad(list(s.messages).some((m) => !['them', 'us'].includes(m?.side)),
      'messages: each has `side` "them" or "us"')],
  alerts: (s) => [...items(list(s.cards), 3, 8, 'cards', (c) => c?.text),
    ...bad(list(s.cards).some((c) => !words(c?.from)),
      'cards: each has `from`')],
  record: (s) => [...bad(!words(s.title), 'record: a `title`'),
    ...items(list(s.rows), 4, 6, 'rows', (r) => r?.value),
    ...bad(list(s.rows).some((r) => !words(r?.label)),
      'rows: each has a `label`')],
  pile: (s) => [...items(list(s.items), 6, 3, 'items', (x) => x),
    ...bad(list(s.items).length < 3, 'items: at least 3 for a pile'),
    ...bad(list(s.items).some((x) => String(x).length > 26),
      'items: 26 characters at most each')],
  clock: (s) => bad(!/^\d{1,2}:\d{2}$/.test(s.time ?? ''),
    'clock: `time` as 17:40'),
};

export function drawnFaults(show, n) {
  const check = KINDS[show?.kind];
  if (!check) return [`beat ${n}: show.kind is one of ${
    Object.keys(KINDS).join(', ')}`];
  return check(show).map((x) => `beat ${n}: ${x}`);
}

const strings = (v, out = []) => {
  if (typeof v === 'string') out.push(v);
  else if (v && typeof v === 'object') {
    Object.values(v).forEach((x) => strings(x, out));
  }
  return out;
};
const read = (b) => strings({ w: b.words, s: { ...b.show, kind: '' } });

// a time of day and a date set the scene; they claim nothing
const MONTH = '(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*';
const SCENE = new RegExp(`\\b\\d{1,2}:\\d{2}\\b|\\b\\d{1,2} ${MONTH}\\b|\\b${
  MONTH} \\d{1,2}\\b`, 'gi');
const MONEY = /\b(AED|Dhs?|dirhams?|USD)\b|[$%٪]|per ?cent/i;

/** Figures the order's facts do not hold: a scene's time or date is the
 * only number a film may make up. */
export function figureFaults(beats, facts) {
  return beats.flatMap((b, i) => read(b).flatMap((t) => {
    const left = t.replace(SCENE, '').replace(/[\w-]*\.(xlsx|pdf|docx|jpg)/gi,
      '');
    const figures = left.match(/[\d٠-٩][\d٠-٩.,]*/g) ?? [];
    const made = figures.filter((f) => !facts.includes(f));
    return made.length || (MONEY.test(left) && !facts.includes(left))
      ? [`beat ${i + 1}: "${t}" holds a figure the order's facts do not: `
        + 'leave numbers, prices and percentages out'] : [];
  }));
}

const IDS = /\b(story-[a-z]+|recipe-[a-z-]+|type-in-motion|word-cascade)\b/i;

export const idFaults = (beats) => beats.flatMap((b, i) => (
  strings([b.words, b.moves]).some((t) => IDS.test(t))
    ? [`beat ${i + 1}: write plain words, never a template name`] : []));
