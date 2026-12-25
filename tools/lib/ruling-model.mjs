// Who decides between two agents decides on the ruling model (LEDGER 5dh):
// one row of org/runtime.json, met at the model door while a ruling is
// asked for. Every other call keeps the model it was made with.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';

const RUNTIME = new URL('../../org/runtime.json', import.meta.url);
const deciding = new AsyncLocalStorage();

/** `run()`, every model call in it a manager's decision. */
export const asRuling = (run) => deciding.run(true, run);

/** The model a call asked for on `model` goes out on. */
export function modelNow(model) {
  if (!deciding.getStore()) return model;
  const m = JSON.parse(fs.readFileSync(RUNTIME, 'utf8')).rulingModel;
  if (!m) throw new Error('org/runtime.json has no rulingModel');
  return m;
}
