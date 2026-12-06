// Command-line parsing for validate-pack.
import path from 'node:path';
import { UsageError } from './util.mjs';

export function parseArgs(argv, defaultRoot) {
  const opts = { root: defaultRoot, json: false, all: false, pack: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--root') {
      const v = argv[i + 1];
      if (!v || v.startsWith('--')) {
        throw new UsageError('--root needs a directory');
      }
      opts.root = path.resolve(v);
      i += 1;
    } else if (a === '--json') opts.json = true;
    else if (a === '--all') opts.all = true;
    else if (a.startsWith('--')) throw new UsageError(`unknown option ${a}`);
    else if (opts.pack) throw new UsageError('give one pack directory only');
    else opts.pack = a;
  }
  if (opts.all === Boolean(opts.pack)) {
    throw new UsageError('give a pack directory or --all, not both or none');
  }
  return opts;
}
