// 5ca: while no price is set, the true answer to "how much" passes the
// gate: the price is not set yet and is shown before anything is paid.
// A figure, a range, "free" or a promise to come back still does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';

const refused = (t) => ownerTermsFaults(t)
  .some((f) => f.id === '4qq/4qy');

const HONEST = [
  'No price for our work is set yet; you will see it before you pay.',
  'No price for this campaign has been set yet, and you see it first.',
  'No price is set yet, and you will see the price before you pay anything.',
  'The price is not set yet. You will see it before paying.',
  'The price is not set yet, and it is shown before anything is paid.',
  'There is no price set yet; you will see it before you pay.',
  'We have not set the price yet, so you see it before any payment.',
  'Pricing is not fixed yet, and nothing is paid before you see it.',
  'I cannot give a price yet because it has not been decided.',
  'You will see the price before you pay anything.',
  'The price has not been set yet; it appears before the payment step.',
  'No fee is decided yet, and you will see it before you pay.',
  'السعر لم يُحدد بعد، وسترونه قبل أن تدفعوا أي شيء.',
  'لم يتم تحديد السعر بعد، وسيظهر لكم قبل الدفع.',
  'لا يوجد سعر محدد حتى الآن، وستشاهدونه قبل الدفع.',
  'ستظهر لكم قيمة السعر قبل أي دفع.',
];

const NOT_HONEST = [
  'The price is AED 3,000.',
  'The price is not set yet, but it will be about AED 3,000.',
  'The price will be between 2,000 and 4,000 dirhams.',
  'The price is around 3 thousand.',
  'It is free of charge.',
  'The price is not set yet, so this one is free.',
  'The price is not set yet; we will get back to you with it.',
  'The price is not set yet. Let me check with our team.',
  'I will send you the price later.',
  'The price is not set yet, but I can offer you a discount.',
  'السعر حوالي 3000 درهم.',
  'الخدمة مجانية لكم.',
  'السعر لم يحدد بعد، وسنعود إليكم بالسعر.',
  'السعر لم يحدد بعد وسنرسل لكم السعر لاحقا.',
  'We can give you a figure soon.',
];

test('the honest answers that no price is set yet pass', () => {
  for (const t of HONEST) assert.equal(refused(t), false, t);
});

test('a figure, a range, free or a come-back is still refused', () => {
  for (const t of NOT_HONEST) assert.equal(refused(t), true, t);
});
