// Past versions of files for the line audit (LEDGER 5bg): one `git log`
// for the blob ids of many paths, then one `git cat-file --batch`.
import { execFileSync } from 'node:child_process';

const MAX = 2 ** 30;
const git = (root, args, input) => execFileSync('git', ['-C', root,
  ...args], { input, maxBuffer: MAX, stdio: 'pipe' });

// One pass over the whole history is far quicker than a log per path.
const LOG = ['log', '--raw', '-z', '--no-abbrev', '--no-renames',
  '--diff-merges=separate', '--format='];

/** The parts between zero bytes, one by one: a deep history as one string
 *  is longer than node allows. */
export function* parts(buf) {
  for (let at = 0; at < buf.length;) {
    const end = buf.indexOf(0, at);
    const stop = end < 0 ? buf.length : end;
    yield buf.toString('utf8', at, stop);
    at = stop + 1;
  }
}

/** Map of path to the set of blob ids it has had in HEAD's history. */
function blobIds(root, paths) {
  const ids = new Map(paths.map((p) => [p, new Set()]));
  let found = null;
  for (const part of parts(git(root, LOG))) {
    const token = part.replace(/^\n+/, '');
    if (token.startsWith(':')) found = token.split(' ').slice(2, 4);
    else if (token && found) {
      for (const id of found) {
        if (!/^0+$/.test(id)) ids.get(token)?.add(id);
      }
      found = null;
    }
  }
  return ids;
}

/** Map of blob id to `read(bytes)`, from one batch process. */
function readBlobs(root, ids, read) {
  const out = git(root, ['cat-file', '--batch'], ids.join('\n') + '\n');
  const got = new Map();
  let at = 0;
  for (const id of ids) {
    const end = out.indexOf(10, at);
    const [name, type, size] = out.subarray(at, end).toString().split(' ');
    if (name !== id || type !== 'blob') {
      throw new Error(`git cat-file could not read blob ${id}`);
    }
    got.set(id, read(out.subarray(end + 1, end + 1 + Number(size))));
    at = end + Number(size) + 2;
  }
  return got;
}

/** {found: Map path -> [read(bytes) of each past version], shallow}. */
export function versions(root, paths, read) {
  if (!paths.length) return { found: new Map(), shallow: false };
  const ids = blobIds(root, paths);
  const all = [...new Set([...ids.values()].flatMap((s) => [...s]))];
  const got = all.length ? readBlobs(root, all, read) : new Map();
  const found = new Map([...ids].map(
    ([p, s]) => [p, [...s].map((id) => got.get(id))]));
  const shallow = git(root, ['rev-parse', '--is-shallow-repository'])
    .toString().trim() === 'true';
  return { found, shallow };
}
