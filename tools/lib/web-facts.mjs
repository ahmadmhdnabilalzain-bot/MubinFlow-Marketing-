// What the client has on file for a page's claims: their testimonials
// and their prices, as structured intake fields. A chat intake keeps
// them as floor answers, a recorded brief as its own fields. Anything
// else (free text, a model's words) is not on file.
import fs from 'node:fs';
import path from 'node:path';

const text = (v) => typeof v === 'string' && v.trim() !== '';
const rows = (v, keys) => (Array.isArray(v)
  ? v.filter((r) => keys.every((k) => text(r?.[k]))) : []);

function intakeOf(order) {
  const file = order?.intake?.file;
  if (!file) return {};
  try {
    const s = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
    return order.intake.kind === 'chat' ? Object.fromEntries(Object
      .entries(s.floor ?? {}).map(([k, v]) => [k, v?.value])) : s;
  } catch { return {}; }
}

export function onFileOf(order) {
  const s = intakeOf(order);
  return { testimonials: rows(s.testimonials, ['quote', 'by']),
    prices: rows(s.prices, ['item', 'price']) };
}
