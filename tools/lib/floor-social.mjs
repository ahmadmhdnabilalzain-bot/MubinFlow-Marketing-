// The social floor (LEDGER 4mg, 4nt): our post, cover and story frame
// judged blind beside the social rivals' own feed pictures (their shown
// work), not beside web pages. Pure parts: the task, the parse and the
// comparison; the call itself is in tools/floor-social.mjs.
export const POINTS = ['type', 'colour', 'layout', 'imagery', 'clarity',
  'originality'];
const LETTERS = ['A', 'B', 'C', 'D'];

export const taskOf = (order) => [`Four sets of social feed pictures, `
  + 'unlabelled; you are not told whose any is. Files by letter:',
...order.map((e, i) => `${LETTERS[i]}: ${e.files.map((f) =>
  f.name).join(', ')}`),
'Score each set from 0 to 10 on: type (families, scale contrast, '
  + 'rhythm), colour (palette and contrast), layout (hierarchy, focal '
  + 'point, spacing), imagery (quality and fit of the picture), clarity '
  + '(how fast a stranger reads the message), originality (how far it '
  + 'goes beyond what is common in social posts). Judge only what you '
  + 'see. Reply with one JSON object only: {"A": {"type": n, "colour": '
  + 'n, "layout": n, "imagery": n, "clarity": n, "originality": n}, ...}'
  + ' for every letter.'].join('\n');

export function parseScores(text, letters) {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error('floor social: the answer had no scores');
  const j = JSON.parse(m[0]);
  for (const l of letters) for (const c of POINTS) {
    const v = j[l]?.[c];
    if (!(typeof v === 'number' && v >= 0 && v <= 10)) {
      throw new Error(`floor social: ${l}.${c} is missing or not 0 to 10`);
    }
  }
  return j;
}

/** Ours passes only when it is at or above the best rival on every
 * point; `falls` names each point it is below. */
export function compare(ours, rivals) {
  const best = Object.fromEntries(POINTS.map((c) =>
    [c, Math.max(...rivals.map((r) => r[c]))]));
  const falls = POINTS.filter((c) => ours[c] < best[c])
    .map((c) => ({ criterion: c, ours: ours[c], floor: best[c] }));
  return { outcome: falls.length ? 'back' : 'pass', best, falls };
}
