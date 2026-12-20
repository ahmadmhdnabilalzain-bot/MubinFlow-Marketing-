// The business read carries what the client answered (audit of the
// order flow): an answer in the signed intake is never listed `Not
// known:` in the read. The read's agent is given the answers as a
// short list of their own, and a read that calls one of them unknown
// is sent back with the answer. Pure but for the intake file it reads.
import fs from 'node:fs';
import path from 'node:path';

/** Answers the read must carry, with the words a read line about it
 * would use (a line that says `Not known` and uses one is a fault). */
const CARRIED = {
  enquiries: /enquir|inbox|form|lead/i,
  contact: /contact|phone|number|email|whatsapp/i,
  launch: /launch|go-live|live date|deadline/i,
  domain: /domain/i,
  licence: /licen[cs]e|permit|trn/i,
};

/** The answers of the order's signed intake, field to words. */
export function answersOf(order) {
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return {};
  try {
    const s = JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
      'utf8'));
    return Object.fromEntries(Object.entries(s.floor ?? {})
      .map(([k, a]) => [k, String(a?.value ?? '').trim()])
      .filter(([, v]) => v !== ''));
  } catch { return {}; }
}

/** One line for the agent: what the client answered, to be used. */
export function carriedText(order) {
  const a = answersOf(order);
  const rows = Object.keys(CARRIED).filter((k) => a[k])
    .map((k) => `${k}: ${a[k]}`);
  return rows.length === 0 ? '' : 'Answers the client gave, to be carried '
    + `into the read as stated (never \`Not known:\`): ${rows.join(' | ')}`;
}

/** The faults of a read that lists an answered field as not known. */
export function carriedFaults(order, text) {
  const a = answersOf(order);
  const out = [];
  for (const line of String(text).split('\n')) {
    if (!/not known/i.test(line)) continue;
    for (const [k, re] of Object.entries(CARRIED)) {
      if (a[k] && re.test(line)) out.push(`the read says "Not known" of `
        + `${k}, which the client answered: ${a[k].slice(0, 120)}; write `
        + 'that answer on the line');
    }
  }
  return [...new Set(out)];
}
