// For tests: an order whose signed intake is filed again, in a temporary
// copy, by the real door with a stand-in looker. No mark is written by
// hand, and the real file is not touched. An upload whose bytes are not
// in the repository gets stand-in bytes of its own.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { refileIntake } from '../intake-refile.mjs';

/** A stand-in look: the client's own, sharp, with nobody in it. */
export const cleanLooker = async ({ name }) => ({ shows: `file ${name}`,
  own: true, sharp: true, privateData: false, face: false, child: false });

export async function filedAfresh(order, looker = cleanLooker) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refiled-'));
  const intake = path.join(dir, 'signed-intake.json');
  const signed = JSON.parse(fs.readFileSync(
    path.resolve(order.intake.file), 'utf8'));
  signed.uploads = signed.uploads.map((u, n) => {
    if (fs.existsSync(u.ref)) return u;
    const ref = path.join(dir, `${n}-${path.basename(u.ref)}`);
    fs.writeFileSync(ref, `stand-in bytes of ${u.name} ${n}`);
    return { ...u, ref };
  });
  fs.writeFileSync(intake, JSON.stringify(signed));
  const copy = { ...order, intake: { ...order.intake, file: intake } };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(copy));
  await refileIntake(file, { looker });
  return copy;
}
