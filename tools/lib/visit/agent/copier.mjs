// Each finished take goes to the store by itself, so that an end of the
// machine (idle, 4 hours) loses nothing. A take leaves `unfetched` only
// once the store has checked it.
import path from 'node:path';
import { address, upload as push } from './push.mjs';

const PING_MS = 5 * 60_000;
const RETRY_MS = 3 * 60_000;
/** The longest a first copy counts as work in hand. */
const HOLD_MS = 10 * 60_000;

/** Keeps the store machine from ending while this one lives. */
const touch = (store) => fetch(`${address(store)}/`,
  { headers: { 'x-token': store.token } }).catch(() => {});

export function copier({ dir, lane, unfetched, upload = push,
  fetchFn = fetch, ping = touch, retryMs = RETRY_MS,
  clock = Date.now }) {
  let store = null;
  let chain = Promise.resolve();
  let running = 0;
  let error = null;
  let timers = [];
  const tried = new Set();
  const fresh = new Map(); // first copies under way, by when asked
  const waiting = new Set();
  const stored = [];
  const site = `takes-${lane}`;
  function send(name) {
    running += 1;
    if (!tried.has(name)) fresh.set(name, clock());
    tried.add(name);
    chain = chain.then(async () => {
      try {
        await upload(store, site, path.join(dir, name), lane, fetchFn);
        unfetched.delete(name);
        stored.push(`${site}/${name}`);
        if (!waiting.size) error = null;
      } catch (e) {
        error = e.message;
        waiting.add(name);
      } finally {
        running -= 1;
        fresh.delete(name);
      }
    });
  }
  const retry = () => {
    for (const name of [...waiting]) {
      waiting.delete(name);
      send(name);
    }
  };
  return {
    add(name) {
      if (store) send(name);
      else waiting.add(name);
    },
    use(next) {
      store = next;
      ping(store);
      timers.forEach(clearInterval);
      timers = [setInterval(() => ping(store), PING_MS),
        setInterval(retry, retryMs)];
      timers.forEach((t) => t.unref());
      retry();
    },
    retry: () => store && retry(),
    busy: () => running > 0,
    /** What may keep an idle machine up: never a retry. */
    holds: () => [...fresh.values()].some((at) => clock() - at < HOLD_MS),
    stored: () => [...stored],
    error: () => error,
    waiting: () => [...waiting],
    /** True once the running copies are done, false at the limit. */
    async wait(ms) {
      let timer;
      const late = new Promise((r) => { timer = setTimeout(r, ms, false); });
      const done = await Promise.race([chain.then(() => true), late]);
      clearTimeout(timer);
      return done;
    },
  };
}
