// Who decides between two agents decides on the ruling model (LEDGER 5dh):
// one row of org/runtime.json, met at the model door while a ruling is
// asked for. Every other call keeps the model it was made with.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';

const RUNTIME = new URL('../../org/runtime.json', import.meta.url);
const store = new AsyncLocalStorage();

/** `run()`, every model call in it a manager's decision on `work`. `ask`
 * is what the manager is asked now, where it is not the plain ruling. */
export const asRuling = (run, work, ask) => store.run({ work, ask }, run);

/** What is asked now, in the decision now running. */
export const askDecided = () => store.getStore()?.ask;

/** True inside a manager's decision. */
export const deciding = () => store.getStore() !== undefined;

/** The work as it stands, in the decision now running. */
export const workDecided = () => store.getStore()?.work;

/** The model a call asked for on `model` goes out on. */
export function modelNow(model) {
  if (!deciding()) return model;
  const m = JSON.parse(fs.readFileSync(RUNTIME, 'utf8')).rulingModel;
  if (!m) throw new Error('org/runtime.json has no rulingModel');
  return m;
}
