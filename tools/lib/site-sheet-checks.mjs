// The free check of the Arabic brand sheet (W-SITE-DOCS), from the
// pre-handoff checklist: what code can see before a paid review. Pure.
import { promiseFaults } from './site-promises.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

export function sheetFaults(body) {
  const channels = list(body.register?.channels);
  const out = channels.flatMap((c) => [
    ...promiseFaults(c.sampleLine ?? '', {})
      .map(([what, m]) => `sample line: ${what} ("${m}")`),
    ...(/Sample line in English: "/.test(c.whereAndWhy ?? '') ? []
      : [`the sample line of ${c.channel} has no English gloss`])]);
  if (!/mixed audience/.test(body.register?.addressRule ?? '')) {
    out.push('the address rule does not say how a mixed audience is '
      + 'addressed');
  }
  if (/0{3} 0{4}/.test(JSON.stringify(body.numbersAndFormats ?? {}))) {
    out.push('a number format holds a placeholder');
  }
  return out.map((x) => `site-guard: ${x}`);
}
