// The business read's open fields as client questions. The read lists
// what it could not state ("8. Open fields:"); each field that waits
// on the client (every one but those the agency itself settles)
// becomes one question, filed through the same route as an agent's, so
// the note "the account manager asks the client" is carried, not lost.
// A field that is ours (fonts we choose, the strategist's scan) is not
// the client's to answer and is left out.

const SECTION = /^\s*\d+\.\s*Open fields:?\s*$/im;
const OURS = /which we choose|we choose|\(the [a-z ]*strategist/i;

/** The open-field lines of a business read, text as written. */
export function openFieldsOf(text) {
  const at = String(text).search(SECTION);
  if (at < 0) return [];
  const lines = String(text).slice(at).split('\n').slice(1);
  const out = [];
  for (const l of lines) {
    if (l.trim() === '') break;
    const m = /^\s*[-*]\s+(.*)$/.exec(l);
    if (m) out.push(m[1].trim());
  }
  return out;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** The topic of a field: the words after "Not known:" up to the first
 * bracket, comma clause or full stop. */
function topicOf(field) {
  return field.replace(/^not known:\s*/i, '')
    .split(/\s*[(]|,\s*which|\.\s/)[0].replace(/[.;:]\s*$/, '').trim();
}

export const pointOf = (topic) => topic.toLowerCase().replace(/^the\s+/, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

/** The questions the read's open fields make: [{question, why, point,
 * options?, blocking:false, needs:[], by}]. The filer is the strategist
 * who wrote the read. */
export function questionsFromRead(text, by = 'marketing-strategist') {
  const out = [];
  for (const field of openFieldsOf(text)) {
    if (OURS.test(field) || !/^not known/i.test(field)) continue;
    const topic = topicOf(field);
    if (topic.length < 5) continue;
    const yesNo = /^whether\b/i.test(topic);
    out.push({ by, blocking: false, needs: [], point: pointOf(topic),
      question: yesNo ? `Please confirm: ${topic}.`
        : `Please tell us: ${topic}.`,
      why: 'The business read could not state it from your confirmed '
        + 'brief, and the work that follows is written around it.',
      ...(yesNo ? { options: ['Yes', 'No', 'Not sure yet'] } : {}) });
  }
  return out.map((q) => ({ ...q, question: cap(q.question) }));
}
