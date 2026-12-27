// An order file is never seen half written: the text goes to a file
// beside it and is renamed over it, which is one step on one disk. A
// reader meets the old file or the new one, never a torn one.
import fs from 'node:fs';
import path from 'node:path';

export function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  }
}

/** `from` copied over `to` the same way: whole, or not at all. */
export function copyAtomic(from, to) {
  const tmp = `${to}.${process.pid}.tmp`;
  try {
    fs.copyFileSync(from, tmp);
    fs.renameSync(tmp, to);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  }
}

const RENDERED = /\.(mp4|mov|m4a|mp3|wav|png|jpe?g|webp)$/i;

/** `run(args)` with the file args end on written beside itself and renamed:
 * a render that dies leaves no half file under the name. */
export function wholeOutput(args, run) {
  const out = String(args.at(-1));
  if (!RENDERED.test(out) || out.includes('%')) return run(args);
  const tmp = path.join(path.dirname(out),
    `.tmp${process.pid}-${path.basename(out)}`);
  try {
    const got = run([...args.slice(0, -1), tmp]);
    if (fs.existsSync(tmp)) fs.renameSync(tmp, out);
    return got;
  } finally { fs.rmSync(tmp, { force: true }); }
}
