// The fresh read and the seat that ends its talk, wired as one (LEDGER
// 5dg). The returned piece's talk is asked as `(talk, text)`.
import { seatAsk } from './approval-seats.mjs';
import { askSenior } from './second-read.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;

/** `call` stands in for the metered model call. */
export const freshReadSeats = (call) => ({ secondRead: askSenior,
  talkAsk: (i, text) => seatAsk({ root: ROOT, call,
    docOf: () => text })(i) });
