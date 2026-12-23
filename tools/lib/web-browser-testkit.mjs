// Browser tests get a time limit and never leave a browser or a server
// behind. A test file that opens a browser takes `test` from here: each
// test has a limit (BROWSER_MS unless it names its own), and whatever
// was kept is closed after the last one, passed, failed or timed out.
import nodeTest, { after } from 'node:test';
import { closeKept } from './web-browser-keep.mjs';

export { closeKept, keep, launch } from './web-browser-keep.mjs';
export const BROWSER_MS = 180_000;

export default function test(name, options, fn) {
  if (typeof options === 'function') [options, fn] = [{}, options];
  return nodeTest(name, { timeout: BROWSER_MS, ...options }, fn);
}

after(closeKept);
