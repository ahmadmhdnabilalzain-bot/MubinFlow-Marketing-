// What the business says today (W-SITE-DOCS): the audience and the need,
// read from the client brief with its later amendments applied, never
// the first intake's wording where the brief has moved on. A sentence
// holding a withdrawn or forbidden word is left out.
import { copyFaults } from './site-copy-gates.mjs';

const clean = (text, facts) => String(text ?? '')
  .replace(/\s*\((?:LEDGER [^)]*|Amendments? [^)]*)\)/gi, '')
  .replace(/^Stated:\s*/i, '')
  .split(/(?<=\.)\s+/)
  .filter((s) => s.trim() && !copyFaults({ text: s }, facts)
    .some((x) => !/figure/.test(x.fault)))
  .join(' ').trim();

/** { audience, need }; '' where nothing clean is held. */
export function currentWords(brief, intakeOffer, facts) {
  const who = brief?.customers?.idealCustomerWho;
  const need = brief?.offerAndSalesProcess?.competitivePosition;
  return { audience: clean(who, facts),
    need: clean(need, facts) || clean(intakeOffer, facts) };
}
