// Two paid takes refused (LEDGER 5cv): no other maker is ever tried, so
// the piece goes to the lead. What was asked and made is kept on the
// order for them; nothing more is bought.
import { readOrder } from './card-record.mjs';
import { writeOrderFile } from './hand-edit.mjs';

export function toLead({ file, step }, points) {
  const order = readOrder(file);
  const had = (order.toLead ?? []).some((x) => x.step === step);
  if (!had) writeOrderFile(file, { ...order,
    toLead: [...(order.toLead ?? []), { step, points }] });
  return { ok: false, code: 'failed', message: `${step}: refused twice; it `
    + 'goes to the lead: no other picture maker is tried (LEDGER 5cv)' };
}
