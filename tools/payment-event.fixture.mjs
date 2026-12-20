// Test fixture only (LEDGER 4qx): stands for the verified payment
// event when a tool test needs an order file to hold a payment. No
// tool or command in the product writes this; paid comes only from
// the signature-verified provider event in the app.
import fs from 'node:fs';

export function receiveEvent(file, order) {
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  const id = order ?? o.orderId;
  o.payments = [...(o.payments ?? []), { order: id, paid: true,
    event: { id: `evt-${id}`, amount: 1, currency: 'AED',
      at: '2026-12-20T00:00:00Z' } }];
  fs.writeFileSync(file, JSON.stringify(o));
}
