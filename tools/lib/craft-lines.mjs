// The camera, light and cut faults code reads off a film plan's words.
const SIZES = [['extreme close-up', /extreme close[- ]?up/i],
  ['medium close-up', /medium close[- ]?up/i],
  ['close-up', /close[- ]?up/i], ['extreme wide', /extreme wide/i],
  ['medium', /\bmedium\b/i], ['full', /\bfull shot\b/i],
  ['wide', /\bwide\b/i]];
const MOVES = [['push', /push[- ]?in|dolly in/i],
  ['pull', /pull[- ]?out|dolly out/i], ['pan', /\bpan\b/i],
  ['tilt', /\btilt/i], ['track', /\btrack/i], ['orbit', /\borbit/i],
  ['crane', /\bcrane\b|\bdrone\b/i], ['locked', /locked|fixed shot/i],
  ['handheld', /hand-?held/i]];
const SIZE_OF = (s) => SIZES.find(([, re]) => re.test(s))?.[0] ?? null;
const hits = (s, list) => list.filter(([, re]) => re.test(s))
  .map(([n]) => n);

/** { notes }: the places a film ask breaks a camera or cut rule. */
export function craftOf(film) {
  const shots = film.shots ?? [];
  const notes = [];
  const sizes = shots.map((s) => SIZE_OF(s.scene ?? ''));
  shots.forEach((s, i) => {
    const at = `shot ${i + 1}`;
    if (!sizes[i]) notes.push(`${at} names no shot size`);
    const mv = hits(s.scene ?? '', MOVES);
    if (mv.length > 1) notes.push(`${at} holds ${mv.length} camera moves`);
  });
  for (let i = 2; i < sizes.length; i += 1) {
    if (sizes[i] && sizes[i] === sizes[i - 1]
      && sizes[i] === sizes[i - 2]) notes.push('three shots of one '
      + `size in a row at shot ${i + 1}`);
  }
  return { notes };
}
