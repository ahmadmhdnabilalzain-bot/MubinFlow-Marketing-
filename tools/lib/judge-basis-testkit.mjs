// What the picture judge must hold to be asked (judge-basis.mjs), filed
// for a test order: a signed concept and the client's own words.
import fs from 'node:fs';
import path from 'node:path';

/** `order` with a concept document and an intake filed in `dir`. */
export function withBasis(dir, order) {
  const put = (name, value) => {
    const at = path.join(dir, name);
    fs.writeFileSync(at, JSON.stringify(value));
    return at;
  };
  const concept = put('basis-concept.json', { body: { landingConcepts:
    [{ id: 'c1', idea: 'one clear idea' }] } });
  return { ...order,
    intake: { file: put('basis-intake.json', { brief: 'the brief in the '
      + 'client\'s own words', answers: {} }) },
    records: [...order.records ?? [],
      { artifact: 'website-concept', files: [concept] }] };
}
