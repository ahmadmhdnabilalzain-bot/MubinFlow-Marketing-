// The one strict reading of a contact-check judge: a pass is said, never
// assumed. Each read gives { got } or { why }; a why is no verdict.
const OWNERS = ['web-developer', 'copywriter'];
const MOST = 300;

const plain = (v) => v !== null && typeof v === 'object'
  && !Array.isArray(v);
/** True where a value holds a letter or a digit. */
export const worded = (v) => typeof v === 'string' && /[\p{L}\p{N}]/u.test(v);

/** The one JSON object of `text`, holding no "error"; else undefined. */
function objectOf(text) {
  const body = /\{[\s\S]*\}/.exec(String(text ?? ''))?.[0];
  try {
    const v = JSON.parse(body);
    return plain(v) && !('error' in v) && !('errors' in v) ? v : undefined;
  } catch { return undefined; }
}

const shortWords = (v) => worded(v) && v.length <= MOST;
const rowOk = (f) => plain(f) && shortWords(f.page) && shortWords(f.problem)
  && shortWords(f.evidence) && worded(f.recommendation)
  && OWNERS.includes(f.owner);

/** The specialist's audit: a summary and a real list of findings. */
export function auditOf(text) {
  const v = objectOf(text);
  if (!v) return { why: 'the Conversion Specialist gave no readable audit' };
  if (!worded(v.summary)) {
    return { why: 'the Conversion Specialist gave no summary',
      again: 'Your last answer had no summary. Answer with one.' };
  }
  if (!Array.isArray(v.findings) || !v.findings.every(rowOk)
    || (v.leads !== undefined && !Array.isArray(v.leads))) {
    return { why: 'the Conversion Specialist gave no list of findings',
      again: 'Your last answer was not the shape asked: "findings" is a '
        + 'list, empty where there is no fault, each with page, problem and '
        + `evidence in under ${MOST} characters, recommendation and owner.` };
  }
  return { got: v };
}

/** The director's answer: a yes, or a no with its reason. */
export function signOf(text) {
  const v = objectOf(text);
  if (v?.sign === true) return { got: { yes: true } };
  if (v?.sign === false && worded(v.why)) {
    return { got: { why: v.why.trim() } };
  }
  return { why: 'the creative director refused to sign without a reason' };
}

/** `{"settled": true|false, "words": "..."}`; "true" as text is no flag. */
export function saidOf(text) {
  const v = objectOf(text);
  if (typeof v?.settled !== 'boolean' || !worded(v.words)) {
    return { why: 'the Conversion Specialist did not say settled or not' };
  }
  return { got: { settled: v.settled, words: v.words.trim() } };
}
