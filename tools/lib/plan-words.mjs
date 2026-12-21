// Small word tools the plan-trace checks share (W-PLAN-TRACE): the
// words of a text, in a plain form, so a plan and what was made from
// it can be compared without a model. Free: no call, no file.

const STOP = new Set(('a an the and or but of to in on at by for with '
  + 'from as is are was were be it its this that these those into onto '
  + 'over under up down out then than so no not one two three while '
  + 'where which who whom whose their there his her he she they them '
  + 'we you i our your').split(' '));

/** A word cut to a plain form: plural and -ing/-ed endings dropped. */
export function stem(w) {
  let x = w.toLowerCase();
  if (x.length > 5 && x.endsWith('ing')) x = x.slice(0, -3);
  else if (x.length > 4 && x.endsWith('ed')) x = x.slice(0, -2);
  else if (x.length > 4 && x.endsWith('ies')) x = `${x.slice(0, -3)}y`;
  // `es` is a plural only after s, x, z, ch, sh (boxes, watches)
  else if (/(s|x|z|ch|sh)es$/.test(x) && x.length > 4) x = x.slice(0, -2);
  else if (x.length > 3 && x.endsWith('s') && !x.endsWith('ss')) {
    x = x.slice(0, -1);
  }
  // cake, cakes, bake, baking and baked are one word
  return x.length > 3 && x.endsWith('e') ? x.slice(0, -1) : x;
}

/** Every word of a text in plain form (no stop words by default). */
export function wordsOf(text, { stop = true } = {}) {
  return (String(text ?? '').toLowerCase().match(/[\p{L}\p{N}'-]+/gu) ?? [])
    .map((w) => w.replace(/^['-]+|['-]+$/g, '')).filter(Boolean)
    .filter((w) => !stop || !STOP.has(w)).map(stem);
}

/** The share (0 to 1) of the words of `plan` that `text` holds. */
export function coverage(plan, text) {
  const want = [...new Set(wordsOf(plan))];
  if (want.length === 0) return 1;
  const have = new Set(wordsOf(text));
  return want.filter((w) => have.has(w)).length / want.length;
}

/** The words `text` holds that `base` does not, each once. */
export function addedWords(base, text) {
  const have = new Set(wordsOf(base, { stop: false }));
  return [...new Set(wordsOf(text, { stop: false }))]
    .filter((w) => !have.has(w));
}

/** People a prompt may not gain beyond its plan (plain forms). */
export const PEOPLE = new Set(['man', 'men', 'woman', 'women', 'people',
  'person', 'crowd', 'child', 'children', 'kid', 'girl', 'boy', 'couple',
  'family', 'customer', 'staff', 'passer-by', 'passerby', 'group',
  'someone', 'friend', 'worker', 'chef', 'baker', 'waiter'].map(stem));

/** Words that ask for writing on the picture (plain forms). */
export const WRITING = new Set(['text', 'word', 'letter', 'lettering',
  'caption', 'subtitle', 'title', 'headline', 'logo', 'sign', 'slogan',
  'label', 'banner', 'poster', 'writing', 'typography'].map(stem));
