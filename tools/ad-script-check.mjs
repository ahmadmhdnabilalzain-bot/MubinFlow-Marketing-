// The ad and video script check: `node tools/ad-script-check.mjs
// <script.json> [...]`. Prints each script's faults, one a line, and
// exits 1 if any script has one. The fields are in
// skills/copywriter/frameworks/ad-script-fields.md. No calls.
import './lib/ts-load.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const { checkScript, requiredScriptReasons } = await import(
  '../packages/engine/src/marketing/ad-script.ts');

export { checkScript, requiredScriptReasons };

/** Check script files; returns `{ file, faults }` for each. */
export function checkFiles(files) {
  return files.map((file) => ({ file, faults: checkScript(
    JSON.parse(fs.readFileSync(file, 'utf8'))) }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error('usage: node tools/ad-script-check.mjs <script.json>');
    process.exit(2);
  }
  let bad = 0;
  for (const { file, faults } of checkFiles(files)) {
    if (faults.length === 0) console.log(`ok ${file}`);
    for (const f of faults) {
      bad++;
      console.log(`${file}: ${f.rule} at ${f.where}: ${f.why}`);
    }
  }
  process.exit(bad ? 1 : 0);
}
