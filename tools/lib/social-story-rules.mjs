// What a story film's drawn moments may hold: the fields of each kind,
// no figure the order's facts do not give, and no template name.
import { words } from './social-story.mjs';
import { madeFigures, TIME } from './social-story-figures.mjs';

const CLOCK = new RegExp(`^${TIME}$`);
const list = (x) => (Array.isArray(x) ? x : []);
const bad = (cond, say) => (cond ? [say] : []);

const items = (rows, n, max, what, of) => [
  ...bad(!rows.length || rows.length > n, `${what}: 1 to ${n} of them`),
  ...rows.flatMap((r) => bad(!words(of(r)) || words(of(r)) > max,
    `${what} "${of(r) ?? ''}": 1 to ${max} words`))];

const short = (x, n) => words(x) > 0 && words(x) <= n;

const KINDS = {
  words: () => [],
  // as many as the client has, as far as a phone screen holds them
  systems: (s, { art }) => [...bad(list(s.systems).length < 2
      || list(s.systems).length > 9
      || list(s.systems).some((x) => !short(x?.name, 3)
        || words(x?.note) > 4),
    'systems: 2 to 9, each with a `name` of 1 to 3 words and, if any, a '
      + '`note` of 4 at most'),
    ...bad(list(s.systems).some((x) => x?.note)
      && list(s.systems).some((x) => !x?.note),
    'systems: a `note` on every one or on none'),
    ...(s.one ? [...bad(!short(s.one.name, 5), 'one: a `name`'),
      // the motion art form joins them without a list of rows
      ...(art && !s.one.rows ? []
        : items(list(s.one.rows), 5, 6, 'rows', (r) => r?.value)),
      ...bad(list(s.one.rows).some((r) => !short(r?.label, 2)),
      'one.rows: each with a `label` of 1 or 2 words')]
      : [])],
  app: (s) => [...bad(!short(s.title, 3), 'app: a `title` of 1 to 3 words'),
    ...items(list(s.items), 4, 6, 'items', (x) => x),
    ...bad(list(s.items).length < 2, 'items: 2 to 4')],
  picture: () => [],
  end: () => [],
  chat: (s) => [...bad(!words(s.who), '`who`: the sender, a role'),
    ...items(list(s.messages), 3, 9, 'messages', (m) => m?.text),
    ...bad(list(s.messages).some((m) => !['them', 'us'].includes(m?.side)),
      'messages: each has `side` "them" or "us"')],
  alerts: (s) => [...items(list(s.cards), 3, 8, 'cards', (c) => c?.text),
    ...bad(list(s.cards).some((c) => !words(c?.from)),
      'cards: each has `from`'),
    ...bad(list(s.cards).some((c) => c?.time && !CLOCK.test(c.time)),
      'cards: `time` as 17:40'),
    ...bad(new Set(list(s.cards).map((c) => !c?.time)).size > 1,
      'cards: a `time` on every card or on none')],
  record: (s) => [...bad(!words(s.title), 'record: a `title`'),
    ...items(list(s.rows), 4, 6, 'rows', (r) => r?.value),
    ...bad(list(s.rows).some((r) => !words(r?.label)),
      'rows: each has a `label`')],
  pile: (s) => [...items(list(s.items), 6, 3, 'items', (x) => x),
    ...bad(list(s.items).length < 3, 'items: at least 3 for a pile'),
    ...bad(list(s.items).some((x) => String(x).length > 26),
      'items: 26 characters at most each')],
  clock: (s) => bad(!CLOCK.test(s.time ?? ''), 'clock: `time` as 17:40'),
};

export const SHOW_KINDS = Object.keys(KINDS);

export function drawnFaults(show, n, form = {}) {
  const check = KINDS[show?.kind];
  if (!check) return [`beat ${n}: show.kind is one of ${
    Object.keys(KINDS).join(', ')}`];
  return check(show, form).map((x) => `beat ${n}: ${x}`);
}

const strings = (v, out = []) => {
  if (typeof v === 'string') out.push(v);
  else if (v && typeof v === 'object') {
    Object.values(v).forEach((x) => strings(x, out));
  }
  return out;
};
const read = (b) => strings({ w: b.words, s: { ...b.show, kind: '' } });

export const figureFaults = (beats, facts) => beats.flatMap((b, i) =>
  read(b).flatMap((t) => (madeFigures(t, facts).length
    ? [`beat ${i + 1}: "${t}" holds a figure the order's facts do not: `
      + 'leave numbers, prices and percentages out'] : [])));

// a line break or a direction control could pose as another part of the
// script the client approves
const CONTROL = /[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;

export const controlFaults = (beats) => beats.flatMap((b, i) => (
  strings([b.words, b.moves, b.show]).some((t) => CONTROL.test(t))
    ? [`beat ${i + 1}: one line each, with no line breaks or control `
      + 'characters'] : []));

const IDS = /\b(story-[a-z]+|recipe-[a-z-]+|type-in-motion|word-cascade)\b/i;

export const idFaults = (beats) => beats.flatMap((b, i) => (
  strings([b.words, b.moves]).some((t) => IDS.test(t))
    ? [`beat ${i + 1}: write plain words, never a template name`] : []));
