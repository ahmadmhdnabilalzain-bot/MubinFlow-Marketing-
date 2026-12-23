#!/usr/bin/env node
// LEDGER 4nx: move rival media between this checkout and the private
// references repository (clone: MF_REFERENCES_DIR).
//   node tools/references.mjs pull [list.sha256 ...]   (none: all lists)
//   node tools/references.mjs push <list.sha256>
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { allLists, pull, push, refsDir } from './lib/references.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

const trailerOf = (env) => env.CLAUDE_CODE_SESSION_ID
  ? `Claude-Session: https://claude.ai/code/session_${
    env.CLAUDE_CODE_SESSION_ID.replace(/^session_/, '')}` : '';

export function main(argv, env = process.env, root = ROOT) {
  const [cmd, ...rest] = argv;
  const dir = refsDir(env);
  if (cmd === 'pull') {
    const r = pull(root, dir, rest.length ? rest : allLists(root));
    console.log(`pulled ${r.copied.length}, missing `
      + `${r.missing.length}, refused ${r.refused.length}`);
    for (const m of r.missing) console.error(`  missing: ${m}`);
    for (const m of r.refused) console.error(`  refused: ${m}`);
    return r.refused.length || r.missing.length ? 1 : 0;
  }
  if (cmd === 'push' && rest.length === 1) {
    const r = push(root, dir, rest[0], trailerOf(env));
    console.log(`pushed ${r.files.length} files`
      + (r.sha ? ` as ${r.sha}` : ' (nothing new)'));
    return 0;
  }
  console.error('usage: references.mjs pull [list ...] | push <list>');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) {
    console.error(`references: ${e.message}`);
    process.exitCode = 1;
  }
}
