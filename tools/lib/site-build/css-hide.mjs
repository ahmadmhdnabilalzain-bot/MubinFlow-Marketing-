// Which rule of a seat's CSS hides words, named so it can be mended. An
// empty ornament (::before, ::after) holds no words, and a motion may
// start from nothing: only what it ends on is judged.
const HIDES = new RegExp(['display\\s*:\\s*none',
  'visibility\\s*:\\s*hidden', 'opacity\\s*:\\s*0(\\.0+)?\\s*(?=;|!|$)',
  '(?<![-\\w])color\\s*:\\s*transparent',
  'font-size\\s*:\\s*0(?![.\\d])'].join('|'), 'i');
const STEP = /^(from|to|[\d.]+%)$/i;
const LAST = /^(to|100%)$/i;
const ORNAMENT = /::?(before|after)\b/i;

/** Does a rule under `selector` show words at all? */
function holdsWords(selector) {
  const parts = selector.split(',').map((s) => s.trim());
  if (parts.every((p) => STEP.test(p))) return parts.some((p) =>
    LAST.test(p));
  return !parts.every((p) => ORNAMENT.test(p));
}

/** One fault for each rule that hides words: "selector{declaration}". */
export function hiddenWords(css) {
  const out = [];
  for (const [, before, body] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const selector = before.split(';').at(-1)
      .replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const hit = HIDES.exec(body);
    if (hit && holdsWords(selector)) out.push('css: it may not hide words: '
      + `${selector}{${hit[0].trim()}}`);
  }
  return out;
}
