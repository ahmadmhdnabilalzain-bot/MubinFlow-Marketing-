// Lossless frame proof: frame 0 of every proof clip equals the flat
// text (the same clip at amount 0), and the last frame is bent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateComposition } from
  '../../../../packages/studio/src/validate';
import { prepare } from '../../../../packages/studio/src/prepare';
import { openRenderer } from '../../../../packages/studio/src/renderer';

const here = import.meta.dirname;
const read = (n: string) => JSON.parse(
  fs.readFileSync(path.join(here, `${n}.json`), 'utf8'));

async function frames(raw: any, at: number[]): Promise<Buffer[]> {
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(JSON.stringify(v.refusals));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-'));
  const pre = await prepare(v.composition, here, stage);
  const r = await openRenderer(pre, stage, 1);
  try { return (await r.capture(at)) as Buffer[]; } finally { await r.close(); }
}

const out: string[] = [];
for (const n of ['en-arc', 'ar-arc', 'en-wave', 'ar-wave']) {
  const raw = read(n);
  const flatRaw = JSON.parse(JSON.stringify(raw));
  flatRaw.tracks[0].clips[0].props.amount = 0;
  const [f0, f59] = await frames(raw, [0, 59]);
  const [flat0, flat59] = await frames(flatRaw, [0, 59]);
  const same0 = (f0 as Buffer).equals(flat0 as Buffer);
  const same59 = (f59 as Buffer).equals(flat59 as Buffer);
  out.push(`${n}: frame 0 equals flat frame: ${same0}`);
  out.push(`${n}: frame 59 equals flat frame: ${same59}`);
  fs.writeFileSync(path.join(here, `${n}-f0.png`), f0 as Buffer);
  fs.writeFileSync(path.join(here, `${n}-f59.png`), f59 as Buffer);
}
fs.writeFileSync(path.join(here, 'proof.out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
