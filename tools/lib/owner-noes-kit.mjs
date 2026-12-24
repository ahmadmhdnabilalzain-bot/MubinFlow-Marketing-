// Shared by the owner-noes attempts: load a TypeScript package file and
// keep what each road answered, filed when OWNER_NOES_LOG names a file.
import fs from 'node:fs';

export const ts = (p) => import(new URL(`../../${p}`, import.meta.url));

export function answered(road, answer) {
  const f = process.env.OWNER_NOES_LOG;
  if (f) fs.appendFileSync(f, `${road}: ${String(answer).slice(0, 300)}\n`);
  return answer;
}
