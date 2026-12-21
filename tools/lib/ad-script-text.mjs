// What the writer reads of the script check (W-AD-SCRIPTS). Kept short:
// the reel segment is capped at 4000 tokens. The fields, the beats of the
// explainer and launch shapes and every rule are in the pool file
// skills/copywriter/frameworks/ad-script-fields.md (and library/l8/
// ad-script-shapes.md); the writer searches it before it writes a script.
export const SCRIPT_TEXT = [
  '\n### The script of a spoken reel or story (optional key `adScript`)',
  'A spoken reel or story carries `adScript`; a piece that names a `shape` '
  + '(ad, explainer, launch, testimonial, short-film) MUST. It is checked '
  + 'and sent back with its faults. Read the pool file '
  + '`ad-script-fields.md` for the fields and rules before writing it.'
].join('\n');
