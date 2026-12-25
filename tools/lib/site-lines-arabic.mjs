// The Arabic of a set of our own short lines: the Arabic seat writes
// them meaning for meaning, code checks them, and they go to the gate as
// one group.
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { pairedFaults } from './site-engine-check.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;
export const wordCount = (t) => String(t ?? '').split(/\s+/)
  .filter(Boolean).length;

const SYSTEM = 'You write Modern Standard Arabic for lines of a UAE '
  + 'business website, meaning for meaning, addressing the reader in the '
  + 'plural, product names in Latin letters exactly. No claim the English '
  + 'does not make. A quote is «عرض سعر». Answer one JSON object '
  + '{"lines":[{"id","ar"}]}.';

export const arabicLineFaults = (f, sent) => (lines) => sent.flatMap((l) => {
  const ar = String(list(lines).find((x) => x.id === l.id)?.ar ?? '');
  if (!ARABIC.test(ar)) return [`${l.id}: has no Arabic line`];
  return [...faultLines(copyFaults({ [l.id]: ar }, f)),
    ...pairedFaults([l], [{ id: l.id, ar }], f.client)];
});

/** The sizes the Arabic aims at, told before it is written. */
const sizesOf = (sent, size) => sent.flatMap(({ id }) => {
  const [min, max] = size?.(id) ?? [];
  return min ? [` Aim for ${min} to ${max} Arabic words in line ${id}.`]
    : [];
}).join('');

/** A gate group of `sent` ([{id, en}]) with their Arabic. */
export async function arabicGroup(ctx, f, { key, step, sent, size }) {
  const faults = arabicLineFaults(f, sent);
  const said = await seatRepaired(ctx, { role: 'arabic-editor',
    step, system: `${SYSTEM}${sizesOf(sent, size)}`, facts: f,
    task: JSON.stringify(sent) },
  (a) => faults(a.lines).map((fault) => ({ field: 'lines', fault })));
  return { key, step: key, check: faults, lines: sent.map((l) =>
    ({ ...l, ar: said.lines.find((x) => x.id === l.id).ar.trim() })) };
}

export const FROM_FACTS = 'You write Modern Standard Arabic for a UAE '
  + 'business website from the signed facts only, not as a translation, '
  + 'addressing the reader in the plural, product names in Latin letters '
  + 'exactly. No claim, figure or promise the facts do not hold. ';

/** A gate group written in Arabic from the facts, for a site with no
 * English: `linesOf(answer)` gives [{id, ar}] for the seat's answer. */
export async function arabicFirst(ctx, f, { key, step, system, task,
  linesOf, faults }) {
  const check = (lines) => faults(lines);
  const said = await seatRepaired(ctx, { role: 'arabic-editor', step,
    system: `${FROM_FACTS}${system}`, facts: f, task },
  (a) => check(linesOf(a)).map((fault) => ({ field: 'lines', fault })));
  return { said, group: { key, step: key, check,
    lines: linesOf(said).map((l) => ({ ...l,
      ar: String(l.ar).trim() })) } };
}
