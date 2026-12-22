// The short lines of a returned copy (home sections, questions) held to
// the rules of today: a line that breaks one is a point of its own, so it
// is corrected in the same pass and not found by the next reviewer.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { LINES_OF } from './site-return-lines.mjs';

const pointsFor = (f, part, field) => LINES_OF[part](field)
  .flatMap(([id, line]) => ['en', 'ar'].flatMap((lang) =>
    faultLines(copyFaults({ [id]: line[lang] }, f)))
    .map((fault) => ({ id: `line-rule-${id}`, text: `Line ${fault}.` })));

/** `of` (part -> points) with those points added. */
export function withLineRules(f, body, of) {
  const out = new Map(of);
  const add = (key, points) => points.length
    && out.set(key, [...(out.get(key) ?? []), ...points]);
  if (body.home) add('home', pointsFor(f, 'home', body.home));
  for (const p of body.pages.filter((x) => x.faq)) {
    add(p.path, pointsFor(f, 'faq', p.faq));
  }
  return out;
}
