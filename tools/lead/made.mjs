// What a replayed build returns, kept in the files the flow's own
// `build` command takes, its paths moved from the replay folder to the
// job folder the site is synced into.
import fs from 'node:fs';
import path from 'node:path';

export function keepMade(made, { replayDir, jobDir, cwd = process.cwd() }) {
  const rec = made?.records?.[0];
  if (!rec) return [];
  const moved = rec.files.map((f) => path.relative(cwd, path.join(jobDir,
    path.relative(replayDir, path.resolve(cwd, f)))));
  const out = [['build-record.json', { ...rec, files: moved }],
    ...(made.doc ? [['build-doc.json', made.doc]] : [])];
  return out.map(([name, value]) => {
    const file = path.join(replayDir, name);
    fs.writeFileSync(file, `${JSON.stringify(value, null, 1)}\n`);
    return file;
  });
}
