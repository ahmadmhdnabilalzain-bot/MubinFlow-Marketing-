// The open list a study keeps for itself (LEDGER 5aj): the labelled
// lines of "Where this stands", and whole sections that only list what a
// visit still owes. "Unseen: ..., because ..." is a closed statement.
const STANDS = /^where (?:this|it) stands/i;
const OWED = new RegExp('^(?:still (?:to be seen|open|owed)'
  + '|only a visit can answer|open (?:points|items|list))', 'i');
// a label that starts a sentence or a bullet
const LABEL = new RegExp('^(?:open(?: \\([^)]*\\)| for [^:.]{0,30})?'
  + '(?:,[^:.]{0,30})?:'
  + '|still (?:open|unseen|owed|missing|to)\\b|owed\\b|to open\\b'
  + '|not done\\b|not ready\\b|not yet (?!marked|set)'
  + '|still not (?!marked|set))', 'i');
// the same said in the middle of a sentence
const INSIDE = /\b(?:still to be \w+|owed to a visit)\b/i;
const NONE = /^(?:(?:still )?open: )?(?:nothing|none|unseen)\b/i;

/** Each "## " (or deeper) section as its heading and its text. */
const sections = (text) => text.split(/^#{2,4} /m).slice(1).map((s) => {
  const [head, ...rest] = s.split('\n');
  return { head: head.trim(), body: rest.join('\n') };
});

const bare = (s) => s.replace(/\s+/g, ' ').trim()
  .replace(/^(?:[-*] |\d+\. )/, '').replace(/^\*\*/, '');

const sentences = (body) => body
  .split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)
  .flatMap((block) => bare(block).split(/(?<=[.!?]) (?=[A-Z])/))
  .map(bare);

const isOpen = (s) => !NONE.test(s) && (LABEL.test(s) || INSIDE.test(s));

/** The items a study itself lists as open, each cut short. */
export function openList(text) {
  return sections(text).flatMap(({ head, body }) => {
    if (STANDS.test(head)) return sentences(body).filter(isOpen);
    const all = bare(body);
    return OWED.test(head) && all && !NONE.test(all)
      ? [`${head}: ${all}`] : [];
  }).map((s) => s.slice(0, 70).trim());
}
