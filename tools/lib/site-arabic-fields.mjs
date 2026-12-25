// The Arabic fields of a writer's answer: which field an engine fault
// belongs to, and the direction mark a line needs when it opens with a
// Latin name. The mark cannot be seen, so code sets it, never a writer.
const ARABIC = /[\u0621-\u064A]/;
const FIRST = /[A-Za-z\u0621-\u064A]/;
const RLM = '\u200F';
const FIELD = /^(?:ar|arabic|\w+Ar)$/;

/** The short lines of a page that go with its text. */
export const LINES = ['ctaLabelAr', 'ctaLabel2Ar', 'ctaLabel3Ar',
  'titleAr',
  'descriptionAr'];

/** The field a fault "id: words" is repaired in. */
export const engineFieldOf = (fault) => LINES.find((id) =>
  String(fault).startsWith(`${id}:`)) ?? 'arabic';

function markLine(line) {
  const at = line.search(FIRST);
  if (at < 0 || !/[A-Za-z]/.test(line[at]) || !ARABIC.test(line)
    || line.slice(0, at).includes(RLM)) return line;
  return `${line.slice(0, at)}${RLM}${line.slice(at)}`;
}

/** The answer with every Arabic field's lines marked where needed. */
export function marked(v) {
  if (Array.isArray(v)) return v.map(marked);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k,
    typeof x === 'string' && FIELD.test(k)
      ? x.split('\n').map(markLine).join('\n') : marked(x)]));
}
