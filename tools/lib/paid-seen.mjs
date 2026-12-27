// Preloaded by paid-place-guard.test.mjs: notes, for each paid record a
// run writes, whether the ask named its place.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';

const { writeFileSync, appendFileSync } = fs;

fs.writeFileSync = (file, data, ...rest) => {
  if (String(file).includes('paid-jobs') && String(data).startsWith('{')) {
    const rec = JSON.parse(String(data));
    if (rec.how || rec.piece) {
      appendFileSync(process.env.PAID_SEEN, `${JSON.stringify({
        placed: !!rec.placed, piece: rec.piece, how: rec.how })}\n`);
    }
  }
  return writeFileSync(file, data, ...rest);
};
syncBuiltinESMExports();
