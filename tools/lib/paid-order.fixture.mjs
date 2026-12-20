// Test kits only (LEDGER 4re, 4qx): stands for the verified payment
// event on an order a kit opens, so a test of concept work starts from
// a paid order. A kit opts out with `unpaid` to test the refusal.
export { receiveEvent as payOrder } from '../payment-event.fixture.mjs';
