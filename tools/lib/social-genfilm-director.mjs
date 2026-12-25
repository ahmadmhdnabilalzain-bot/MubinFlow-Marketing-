// The list as a director reads it: every shot says where things end,
// which way they move and where eyes go; one action a shot; one shot is
// named the hardest, which the test take shows.
const str = (x) => typeof x === 'string' && x.trim() !== '';
const SAYS = { end: 'end state', direction: 'screen direction',
  eyeline: 'eyeline' };
// a chain of actions as it is written
const CHAIN = /;|\bthen\b|\bafter which\b|\bbefore (he|she|they)\b/i;

export function directorFaults(shotList) {
  const shots = Array.isArray(shotList) ? shotList : [];
  const out = shots.flatMap((s) => [
    ...Object.entries(SAYS).filter(([k]) => !str(s?.[k]))
      .map(([, words]) => `shot ${s?.shot} states no ${words}`),
    ...(CHAIN.test(s?.action ?? '') ? [`shot ${s.shot}: one action a shot; `
      + 'split this one'] : [])]);
  return shots.filter((s) => s?.hardest === true).length === 1 ? out
    : [...out, 'exactly one shot is marked hardest'];
}
