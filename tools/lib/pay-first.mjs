// LEDGER 4re: the client pays the full amount once the intake is
// complete (documents shared, brief confirmed) and before any concept
// is made. One list of the steps that are concept work, one hold that
// every entry point to them reads, and one rule for when payment may be
// asked. Paid is only ever what the verified Stripe event recorded
// (4qx): this file reads it, never writes it.
import fs from 'node:fs';
import path from 'node:path';
import { orderIsPaid } from './order-wiring.mjs';
import { unbuiltLanguages } from './scope-languages.mjs';
import { readBackHolds } from './read-back.mjs';
import { CARD_STEPS } from './card-path.mjs';

/** The steps that make a concept or show one: nothing here starts
 * on an unpaid order. */
export const CONCEPT_STEPS = ['council-record', 'website-concept',
  'concept-preview', 'website-concept-pictures', ...CARD_STEPS];

/** Our own site has no client to pay: its stand-in is recorded. */
const exempt = (order) => order?.ownSite === true
  && Boolean(order?.standIn?.file);

/** Why concept work is held for payment; [] when `step` is not
 * concept work or the order's own payment is recorded. The code is
 * `unpaid-order`: the same word in every entry point. */
export function payHolds(order, step) {
  if (!CONCEPT_STEPS.includes(step)) return [];
  if (exempt(order) || orderIsPaid(order)) return [];
  return [`unpaid-order: ${step} is concept work and starts only when `
    + `the order${order?.orderId ? ` ${order.orderId}` : ''} is paid in `
    + 'full by the verified Stripe event (LEDGER 4re)'];
}

/** The client's own language answer; a stand-in intake holds no
 * answer, and an order with no intake is held for that already. */
function languageAnswer(order) {
  const { file, kind } = order?.intake ?? {};
  if (!file || kind === 'stand-in') return '';
  const i = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  return i.floor?.language?.value ?? i.floor?.language ?? '';
}

/** A language we do not build is said now, before any money (5bf). */
function languageProblems(order) {
  const named = unbuiltLanguages(languageAnswer(order));
  if (!named.length) return [];
  return [`pay-ask: the client named ${named.join(', ')}, which is not `
    + 'built: a site is built in English or Arabic, so the client is '
    + 'told before paying and chooses among those (LEDGER 5bf)'];
}

/** Why payment may not be asked of the client yet; [] when it may.
 * It is asked after the signed brief is read back and confirmed, and
 * not before: the client pays for a brief they have confirmed. */
export function askProblems(order) {
  const out = languageProblems(order);
  if (order?.intake === undefined) {
    out.push('pay-ask: the intake is not complete (no signed intake)');
  }
  if (!(order?.signed ?? []).includes('client-brief')) {
    out.push('pay-ask: the brief is not signed off yet');
  }
  if (order?.readBack === undefined) {
    out.push('pay-ask: the brief has not been read back to the client');
    return out;
  }
  return [...out, ...readBackHolds(order, 'payment')
    .map((b) => `pay-ask: ${b}`)];
}

/** Whether the order still owes its payment: it is not paid and it
 * is not our own site. */
export const paymentOwed = (order) => !exempt(order)
  && !orderIsPaid(order);

/** Whether the client is to be asked to pay now: the order owes its
 * payment and the brief is confirmed. */
export const mustAskPayment = (order) => paymentOwed(order)
  && askProblems(order).length === 0;
