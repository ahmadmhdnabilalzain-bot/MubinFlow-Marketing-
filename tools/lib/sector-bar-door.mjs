// What the gateway (usage.mjs) asks about the order of a website call
// (LEDGER 5af): a paid picture or film is refused before the concept has
// passed, and what the last comparison sent back to a seat is told to
// that seat. No guide or study page is read or carried.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import { currentScope } from './judging-hold.mjs';

export class BarRefusal extends Error {
  constructor(m) { super(`sector bar refused: ${m}`); }
}

const store = new AsyncLocalStorage();
const list = (v) => (Array.isArray(v) ? v : []);
/** Runs that are not a client's order: the owner's lifted scopes. */
const MODEL_PROVIDERS = ['anthropic', 'google', 'fal', 'elevenlabs'];
const NOT_ORDERS = ['arabic-gate'];
/** Steps that make a picture or film before the concept is written:
 * the concept's own pictures, which the client picks from (4yh). */
const CONCEPT_PICTURES = /preview|card|concept/i;

/** Runs `fn` with the order its website calls are about. `read` gives
 * the order as it stands now, or null when there is none. */
export const withSectorBar = (read, fn) => store.run(read, fn);

/** The same, over an order file; a website call in it is refused when
 * the file cannot be read. */
export const withOrderFile = (file, fn) => orderFiles.run(file,
  () => withSectorBar(() => readOrderAt(file), fn));

const orderFiles = new AsyncLocalStorage();
/** The file of the order in hand, where the caller named one. */
export const orderFileInHand = () => orderFiles.getStore()
  ?? process.env.MF_ORDER_FILE;

function readOrderAt(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    throw new BarRefusal(`the order file ${file} cannot be read (${
      e.code ?? e.name})`);
  }
}

/** The order of this call: the one in hand, else a command-line
 * caller's MF_ORDER_FILE. */
export const orderInHand = () => store.getStore()?.()
  ?? (process.env.MF_ORDER_FILE
    ? readOrderAt(process.env.MF_ORDER_FILE) : null);

const isWebsite = (c) => c.service === 'website'
  || list(c.services).includes('website');

/** True for every website call but the brief's own and the owner's exam
 * scopes: the calls an order stands behind. */
export const barApplies = (c) => isWebsite(c) && !c.preBrief
  && !NOT_ORDERS.includes(currentScope());

/** Refuses a website call that has no order in hand: nothing is spent on
 * work no order stands behind. */
export function needsOrder(c) {
  if (barApplies(c) && !orderInHand()) {
    throw new BarRefusal(`this website call (step ${c.step
      ?? 'unnamed'}, role ${c.role ?? 'unnamed'}) carries no order file: `
      + 'run it through withOrderFile(<the order.json>) or set '
      + 'MF_ORDER_FILE');
  }
}

/** What the last comparison sent back to this seat, or ''. */
export function returnsNote(c) {
  if (!barApplies(c)) return '';
  const own = list(orderInHand()?.barReturns)
    .filter((r) => r.seat === c.role);
  return own.length ? ['## The last comparison sent these back to you',
    ...own.map((r) => `- ${r.why}`)].join('\n') : '';
}

/** For a paid HTTP call (a picture, a film): the order must be in hand
 * and the concept must have passed. Throws the refusal. */
export function barHttp(c, provider) {
  // a rented machine sends no work to a model
  if (!MODEL_PROVIDERS.includes(provider) || !barApplies(c)) return;
  needsOrder(c);
  const order = orderInHand();
  if (provider !== 'fal' || CONCEPT_PICTURES.test(c.step ?? '')) return;
  if (!list(order.signed).includes('website-concept')) {
    throw new BarRefusal('no media is made before the concept has passed');
  }
}
