// Browser tests get a time limit and never leave a browser or a server
// behind: what is opened is kept here and closed after the last test,
// whether the tests passed, failed or ran out of time. A test that
// opens a browser passes `{ timeout: BROWSER_MS }`.
import { after } from 'node:test';

export const BROWSER_MS = 180_000;
const open = new Set();

/** Keeps anything with close() (a browser, a server) for the end. */
export function keep(thing) {
  open.add(thing);
  return thing;
}

export const launch = async (chromium, options) => keep(
  await chromium.launch(options));

export async function closeKept() {
  for (const x of open) {
    try {
      x.closeAllConnections?.();
      await x.close();
    } catch { /* already closed by the test itself */ }
  }
  open.clear();
}

after(closeKept);
