// Putting files in the study store and taking them out: parts small
// enough for the proxy, each file checked by size and sha256.
import fs from 'node:fs';
import path from 'node:path';
import { checkNames } from './agent/names.mjs';
import { address, ask, enc, spot, sum } from './agent/push.mjs';

export { PART, sum, upload } from './agent/push.mjs';

export const listKept = (s, site, fetchFn = fetch, all = false) =>
  ask(s, `${site ? `/list/${enc(site)}` : '/list'}${all ? '?all=1' : ''}`,
    {}, fetchFn);

/** Fetches `<site>/<name>` into `dir`: to a part first, checked, and
 * only then in place of what was there. */
export async function fetchKept(s, which, dir, fetchFn = fetch) {
  const [site, name, ...more] = which.split('/');
  checkNames(site, name ?? '');
  const row = more.length ? null : (await listKept(s, site, fetchFn))
    .find((r) => r.name === name);
  if (!row?.sha256) throw new Error(`no such file in the store: ${which}`);
  const file = path.join(dir, name);
  const temp = `${file}.part`;
  fs.rmSync(temp, { force: true });
  fs.writeFileSync(temp, '');
  let have = 0;
  for (let go = 0; go < 30 && (have < row.bytes || !go); go++) {
    const r = await fetchFn(`${address(s)}${spot('file', site, name)}`,
      { headers: { 'x-token': s.token, range: `bytes=${have}-` } });
    if (!r.ok) throw new Error(`the store answered ${r.status}`);
    try {
      for await (const chunk of r.body) {
        fs.appendFileSync(temp, chunk);
        have += chunk.length;
      }
    } catch { /* cut off: asked again from here */ }
  }
  if (await sum(temp) !== row.sha256) {
    throw new Error(`${name} came back different: the old file stays`);
  }
  fs.renameSync(temp, file);
  return file;
}
