// Makes a watermarked preview, or reads the job number of one (LEDGER 4kv).
//   node tools/watermark.mjs mark <picture> <preview.jpg> --id C-0042-J007
//   node tools/watermark.mjs read <picture>
// The original is only read; the preview is a new file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePreview, readMark } from './lib/watermark.mjs';

async function main([cmd, input, out, ...rest]) {
  if (cmd === 'read') {
    const id = await readMark(input);
    console.log(id ?? 'no mark found');
    process.exitCode = id ? 0 : 1;
    return;
  }
  const idAt = rest.indexOf('--id');
  const id = idAt >= 0 ? rest[idAt + 1] : '';
  if (cmd !== 'mark' || !input || !out || !id) {
    throw new Error('usage: watermark.mjs mark <in> <out.jpg> --id <id> | '
      + 'read <file>');
  }
  if (path.resolve(input) === path.resolve(out)) {
    throw new Error('the preview is a new file, never the original');
  }
  const r = await makePreview(input, id);
  fs.writeFileSync(out, r.jpeg);
  console.log(`preview ${out}: ${r.width}x${r.height}, ${r.copies} copies, `
    + `${r.jpeg.length} bytes`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 2;
  });
}
