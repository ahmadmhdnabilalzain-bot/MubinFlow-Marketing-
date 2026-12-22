// Trims an image prompt to the length asked, without a model call: the
// lowest-priority sentences go first, the rules never. A sentence is a
// rule when it names a palette colour, the headline, a reference image
// or the first-screen frame. Returns the prompt, shortened if it can be
// shortened to the target by dropping only loose sentences.

const sentences = (p) => p.split(/(?<=[.;!?])\s+|\n+/).map((s) => s.trim())
  .filter(Boolean);

/** How much a sentence matters: 3 rules, 2 frame, 1 colour. */
function weight(s, c) {
  const low = s.toLowerCase();
  const hex = (c.palette ?? []).some((h) => low.includes(h.toLowerCase()));
  const head = c.headline && low.includes(String(c.headline).toLowerCase());
  const ref = /wordmark|reference|as supplied|screen file|logo/.test(low);
  if (hex || head || ref) return 3;
  if (/16:9|browser|monitor|first screen|english|header|hero/.test(low)) {
    return 2;
  }
  return 1;
}

/** `prompt` cut to at most `target` characters by dropping sentences
 * of weight 1, then 2 (latest first); weight 3 stays. */
export function trimPrompt(prompt, concept, target) {
  if (prompt.length <= target) return prompt;
  const rows = sentences(prompt).map((s, at) => ({ s, at,
    w: weight(s, concept) }));
  const kept = new Set(rows.map((r) => r.at));
  const size = () => rows.filter((r) => kept.has(r.at))
    .map((r) => r.s).join(' ').length;
  for (const w of [1, 2]) {
    for (const r of [...rows].reverse().filter((x) => x.w === w)) {
      if (size() <= target) break;
      kept.delete(r.at);
    }
  }
  return rows.filter((r) => kept.has(r.at)).map((r) => r.s).join(' ');
}

/** The sentences of `prompt` that `cut` no longer holds: said in the
 * result, so nothing is left out without a word of it. */
export const leftOut = (prompt, cut) => sentences(prompt)
  .filter((s) => !cut.includes(s));

/** Whether a fault line is the length fault. */
export const isLength = (f) => /^the prompt is \d+ characters/.test(f);
