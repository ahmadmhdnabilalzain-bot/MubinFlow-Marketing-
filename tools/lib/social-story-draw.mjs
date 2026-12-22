// The drawn moment of each beat kind, as a studio component and its
// props. The order's own words go in; nothing is invented here.
import { tv } from './social-story-comp.mjs';

const csv = (xs) => xs.join(',');
const lands = (p) => csv(p.at.map((f) => f + p.early));

const DRAW = {
  // what was already said stands there from the first frame
  chat: (s, p) => {
    const all = [...p.before, ...s.messages];
    return { component: 'story-chat', props: { who: tv(s.who),
      messages: all.map((m) => tv(m.text)),
      sides: csv(all.map((m) => m.side)),
      at: csv([...p.before.map(() => -99),
        ...p.at.map((f) => f + p.early)]) } };
  },
  alerts: (s, p) => ({ component: 'story-alerts', props: {
    from: s.cards.map((c) => tv(c.from)), body: s.cards.map((c) =>
      tv(c.text)), at: lands(p), urgent: Number.isInteger(s.urgent)
      ? s.urgent : -1,
    ...(s.cards.every((c) => c.time) ? { times: csv(s.cards.map((c) =>
      c.time)) } : {}) } }),
  record: (s, p) => ({ component: 'story-record', props: {
    title: tv(s.title), labels: s.rows.map((r) => tv(r.label)),
    values: s.rows.map((r) => tv(r.value)), at: lands(p),
    flag: Number.isInteger(s.flag) ? s.flag : -1,
    flagAt: (p.at.at(-1) ?? 20) + p.early + 14,
    ...(tv(s.title).lang === 'en' ? { tag: tv('Example') } : {}) } }),
  pile: (s, p) => ({ component: 'story-pile', props: {
    items: s.items.map(tv), at: lands(p),
    ...(s.query ? { query: tv(s.query) } : {}) } }),
  clock: (s, p) => ({ component: 'story-clock', props: { time: s.time,
    ...(s.day ? { day: tv(s.day) } : {}), start: 2 + p.early } }),
  // apart they stand; with `one` they fly into it, row by row
  systems: (s, p) => ({ component: 'story-systems', props: {
    names: s.systems.map((x) => tv(x.name)),
    ...(s.systems[0]?.note ? { notes: s.systems.map((x) => tv(x.note)) }
      : {}),
    ...(s.one ? { one: tv(s.one.name), joinAt: 22 + p.early,
      labels: s.one.rows.map((r) => tv(r.label)),
      values: s.one.rows.map((r) => tv(r.value)) } : {}) } }),
  app: (s, p) => ({ component: 'story-app', props: { title: tv(s.title),
    items: s.items.map(tv), at: lands(p) } }),
  picture: () => null,
  end: (s, _p, { brand, look }) => {
    const dark = parseInt(look.ground.slice(1, 3), 16) < 128;
    const mark = brand?.wordmark?.[dark ? 'onDark' : 'onLight'];
    return { component: 'story-end', props: {
      name: tv(brand?.name?.split(' - ')[0] ?? s.line ?? 'Brand'),
      ...(mark ? { wordmark: mark } : {}),
      ...(s.line ?? brand?.name ? { product: tv(s.line ?? brand.name) }
        : {}), ...(s.action ? { action: tv(s.action) } : {}) } };
  },
};

/** { component, props, layer?, still? } for a beat, or null for words. */
export const drawn = (show, pace, k) =>
  DRAW[show.kind]?.(show, pace, k) ?? null;

export const DRAWN_KINDS = Object.keys(DRAW);
