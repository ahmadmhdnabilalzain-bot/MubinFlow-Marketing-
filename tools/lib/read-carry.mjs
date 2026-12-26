// The business read carries what the client answered (audit of the
// order flow): an answer in the signed intake is never listed `Not
// known:` in the read. The read's agent is given the answers as a
// short list of their own, and a read that calls one of them unknown
// is sent back with the answer. Pure but for the intake file it reads.
import fs from 'node:fs';
import path from 'node:path';
import { mustRead } from './named-intake.mjs';

/** Answers the read must carry, with the words a read line about it
 * would use (a line that says `Not known` and uses one is a fault). */
const CARRIED = {
  enquiries: /enquir|inbox|\bforms?\b|\bleads?\b/i,
  contact: /contact|phone|number|email|whatsapp/i,
  launch: /launch|(?:site|website|domain) go-live|(?<!go-)live date|deadline/i,
  domain: /domain/i,
  licence: /licen[cs]e|permit|trn/i,
};

/** The answers of the order's signed intake, field to words. */
export function answersOf(order) {
  mustRead(order);
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return {};
  try {
    const s = JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
      'utf8'));
    return Object.fromEntries(Object.entries(s.floor ?? {})
      .map(([k, a]) => [k, String(a?.value ?? '').trim()])
      .filter(([, v]) => v !== ''));
  } catch (e) {
    mustRead(order, e);
    return {};
  }
}

/** One line for the agent: what the client answered, to be used. */
export function carriedText(order) {
  const a = answersOf(order);
  const rows = Object.keys(CARRIED).filter((k) => a[k])
    .map((k) => `${k}: ${a[k]}`);
  return rows.length === 0 ? '' : 'Answers the client gave, to be carried '
    + `into the read as stated (never \`Not known:\`): ${rows.join(' | ')}`;
}

/** The answer itself leaves the address open ("address set ... at
 * build time") and the unknown clause is only that address. */
const addressOpen = (answer, clause) => /address/i.test(answer)
  && /\b(?:set|given|chosen|named)\b[^.]*\b(?:later|build)/i.test(answer)
  && /address/i.test(clause);

/** The faults of a read that lists an answered field as not known. */
export function carriedFaults(order, text) {
  const a = answersOf(order);
  const out = [];
  for (const line of String(text).split('\n')) {
    const at = line.search(/not known/i);
    if (at < 0) continue;
    // each "Not known" says only what follows it, to its sentence end
    // (and a short label before the first: "Contact: Not known")
    const label = at <= 40 ? line.slice(0, at) : '';
    const clauses = line.slice(at).split(/not known/i).slice(1)
      .map((c, i) => (i === 0 ? label : '') + c.split(/\.\s/)[0]);
    for (const unknown of clauses) {
      for (const [k, re] of Object.entries(CARRIED)) {
        if (a[k] && re.test(unknown) && !addressOpen(a[k], unknown)) {
          out.push(`the read says "Not known" of `
          + `${k}, which the client answered: ${a[k]}; `
          + 'write that answer on the line');
        }
      }
    }
  }
  return [...new Set(out)];
}
