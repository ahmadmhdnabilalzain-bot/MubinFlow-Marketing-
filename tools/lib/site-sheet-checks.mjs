// The free check of the Arabic brand sheet (W-SITE-DOCS), from the
// pre-handoff checklist: what code can see before a paid review. Pure.
import { promiseFaults } from './site-promises.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

const ARABIC = /[\u0600-\u06FF]/;
const WRITTEN = { date: /^\d{1,2} [\u0600-\u06FF]+ \d{4}$/,
  time: /^\d{1,2}(:\d\d)? ?(ص|م|صباحاً|مساءً)$/,
  unit: /^\d+ [\u0600-\u06FF]+$/ };

/** The creative director's points: what code can hold of them. */
function pointFaults(body, f) {
  const rows = list(body.numbersAndFormats?.formats);
  const words = list(body.wordsNotUsed);
  const out = Object.entries(WRITTEN).filter(([kind, re]) => !re.test(
    rows.find((r) => r.kind === kind)?.written ?? ''))
    .map(([kind]) => `the ${kind} is not in its Arabic copy form`);
  for (const w of words.filter((x) => /^(CRM|ERP)$/.test(x.word))) {
    if (!ARABIC.test(w.useInstead)) {
      out.push(`${w.word} has no Arabic wording to use`);
    }
  }
  if (words.filter((w) => ARABIC.test(w.word)).length < 2) {
    out.push('the Arabic words for CRM and ERP are not listed');
  }
  if (f.smartLeads && !['AI', 'الذكاء الاصطناعي'].every((x) =>
    words.some((w) => w.word === x))) {
    out.push('the brief\'s AI rule is missing from the words not used');
  }
  return out;
}

export function sheetFaults(body, f = {}) {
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
  return [...out, ...pointFaults(body, f)].map((x) => `site-guard: ${x}`);
}
