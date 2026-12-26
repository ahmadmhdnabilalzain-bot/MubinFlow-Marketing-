// How the launch steps read and write the order file.
import fs from 'node:fs';
import { writeAtomic } from './atomic-write.mjs';
import { homedOrder } from './paper.mjs';

export const readJson = (f) => homedOrder(
  JSON.parse(fs.readFileSync(f, 'utf8')), f);
export const wait = (message, more = {}) => ({ ok: false,
  code: 'not-connected', message: `site launch: ${message}`, ...more });

/** The order file replaced whole, with `change` applied to what stands. */
export function note(file, change) {
  writeAtomic(file, `${JSON.stringify(change(readJson(file)), null, 2)}\n`);
}
export const keep = (file, patch) => note(file, (o) => ({ ...o,
  siteLaunch: { ...o.siteLaunch, ...patch } }));

/** What the launch steps themselves keep: written whole, so a key they
 * delete is gone from the order too. */
const STATE = ['staging', 'prepared', 'live', 'previous', 'domain',
  'rolledBack', 'failed', 'asked', 'place', 'switch', 'release', 'copy',
  'pages'];
export const saveState = (file, more = {}) => (s) => note(file, (o) => {
  const launch = { ...o.siteLaunch, ...more };
  for (const k of STATE) delete launch[k];
  for (const k of STATE) if (s[k] !== undefined) launch[k] = s[k];
  return { ...o, siteLaunch: launch };
});
