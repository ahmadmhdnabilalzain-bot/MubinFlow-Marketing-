// What the writer reads of the script check (W-AD-SCRIPTS): the fields
// of `adScript` and the rules the order enforces on them. The same
// list is the reviewer's (skills/copywriter/frameworks/ad-script-fields.md).
export const SCRIPT_TEXT = [
  '\n### The script of a spoken reel or story (optional key `adScript`)',
  'A reel or story that is spoken or shown with lines carries '
  + '`adScript`; it is checked and sent back with the faults if it fails.',
  '- job (reach | revenue), stage (unaware | problem | solution | '
  + 'product | most-aware), versions.name',
  '- person { trade, place, thisWeek, feel, want, whyNow }; concept '
  + '{ persona, angle, offer, format }',
  '- proofRefs [{ id, file, status: quotable | not-yet | never }]; '
  + 'bigQuestion, guess, turn, onScreen (4 to 6 words), firstFrame',
  '- hooks H1, H2, H3, each { say, visual, onScreen }; lead (2 or more '
  + 'lines) and body lines { t0, t1, say, picture, from: own | licensed '
  + '| built, open?, claim?, proof? }; cta { say, place, after }',
  '`shape` of the piece (and of its script): ad, explainer, launch, '
  + 'testimonial or short-film. A piece that names a shape MUST carry '
  + 'its `adScript`. Explainer: `explainer` { type, seconds 30|45|60, '
  + 'scenes [{ id, idea }] }; each line has `beat` (problem, solution, '
  + 'step x3, proof, cta) and `scene`; at most 2.5 words a second. Launch: '
  + '`launch` { master, bpm, pieces teaser/reveal/launch-day, reveal '
  + '{ t, heroShots }, cutdowns 6/15/30 { seconds, from line ids }, '
  + 'calendar { teaser, reveal, launch, preroll }, availableFrom, where }; '
  + 'lines carry `id`, and start on the beat.',
  'Rules: a sentence is 18 words or fewer; no 20 seconds without an '
  + 'open question; a line that claims names a quotable proof ref; one '
  + 'ask, one place; every line has a picture you can source; no '
  + 'celebrity photo or film still.'].join('\n');
