// The holds a film's shot list names: `hold: { name, seconds }` on a shot
// is a still held at that shot's end (an end card). The frame-rate check
// takes them as [{ from, to }] so a meant hold is not a freeze.

const seconds = (s) => s.seconds ?? 4;
const good = (s) => typeof s.hold?.name === 'string' && s.hold.name.trim()
  && s.hold.seconds > 0 && s.hold.seconds <= seconds(s);

/** Why the shot's hold cannot stand; '' when it can, or it has none. */
export const holdFault = (s) => s.hold === undefined || good(s) ? ''
  : 'hold is { name, seconds }, no longer than the shot';

/** [{ from, to, name }]: each named hold at its shot's end. `ends` are
 * the shots' end times on the film's own clock, as cut. */
export function holdsOf(film, ends) {
  return (film.shots ?? []).flatMap((s, i) => s.hold && good(s)
    ? [{ from: ends[i] - s.hold.seconds, to: ends[i], name: s.hold.name }]
    : []);
}
