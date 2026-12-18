// LEDGER 4nx: rival media live in the private references repository,
// each at the path it has here. This repository keeps the sha256 lists
// (`<64 hex>  <path>`). A list path starting `lab/` is from the
// repository root; any other is from the folder of the list.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const DEFAULT_DIR = '/home/user/mubinflow-references';
const LINE = /^([0-9a-f]{64})\s+(\S+)$/;

export const sha256 = (file) => crypto.createHash('sha256')
  .update(fs.readFileSync(file)).digest('hex');

export function refsDir(env = process.env) {
  return env.MF_REFERENCES_DIR || DEFAULT_DIR;
}

/** Entries {hash, path} of a list; paths are from the repository root. */
export function parseList(text, listPath) {
  const base = path.posix.dirname(listPath.split(path.sep).join('/'));
  const out = [];
  for (const [i, raw] of text.split('\n').entries()) {
    const line = raw.trim();
    if (!line) continue;
    const m = LINE.exec(line);
    if (!m) throw new Error(`${listPath}:${i + 1}: not "<sha256>  <path>"`);
    const p = m[2].startsWith('lab/') ? m[2] : `${base}/${m[2]}`;
    const clean = path.posix.normalize(p);
    if (clean.startsWith('..') || path.posix.isAbsolute(clean)) {
      throw new Error(`${listPath}:${i + 1}: path leaves the repository`);
    }
    out.push({ hash: m[1], path: clean });
  }
  return out;
}

export function readList(root, listPath) {
  const abs = path.resolve(root, listPath);
  if (!fs.existsSync(abs)) throw new Error(`no such list: ${listPath}`);
  return parseList(fs.readFileSync(abs, 'utf8'),
    path.relative(root, abs));
}

/** Every `lab/**` list in the repository, as repository paths. */
export function allLists(root) {
  const out = [];
  const lab = path.join(root, 'lab');
  if (!fs.existsSync(lab)) return out;
  for (const d of fs.readdirSync(lab)) {
    const dir = path.join(lab, d);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.sha256')) out.push(`lab/${d}/${f}`);
    }
  }
  return out;
}

export function requireClone(refDir) {
  if (!fs.existsSync(path.join(refDir, '.git'))) {
    throw new Error(`no references clone at ${refDir}: attach `
      + 'ahmadmhdnabilalzain-bot/MubinFlow-References and run git clone '
      + `--depth 1 <url> ${refDir}, or set MF_REFERENCES_DIR`);
  }
}

/** True when git tracks the path in `root` (false outside a repo). */
export function gitTracks(root, rel) {
  try {
    execFileSync('git', ['-C', root, 'ls-files', '--error-unmatch', rel],
      { stdio: 'ignore' });
    return true;
  } catch { return false; }
}

/** Copy each listed file from the clone to root; refuse any whose
 * hash differs from its list line. Returns {copied, refused, missing}. */
export function pull(root, refDir, lists, tracks = gitTracks) {
  requireClone(refDir);
  const res = { copied: [], refused: [], missing: [] };
  for (const list of lists) {
    for (const e of readList(root, list)) {
      const from = path.join(refDir, e.path);
      const to = path.join(root, e.path);
      if (tracks(root, e.path)) {
        res.refused.push(`${e.path}: tracked here; media never are`);
      } else if (!fs.existsSync(from)) res.missing.push(e.path);
      else if (sha256(from) !== e.hash) {
        res.refused.push(`${e.path}: hash differs from ${list}`);
      } else {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
        res.copied.push(e.path);
      }
    }
  }
  return res;
}

/** Copy one held file from the clone after its hash checks; returns the
 * gap, or null when it is now on disk. Never writes a tracked path. */
export function fetchOne(root, refDir, rel, hash, tracks = gitTracks) {
  const from = path.join(refDir, rel);
  if (!fs.existsSync(path.join(refDir, '.git'))) {
    return `${rel}: held, and no references clone at ${refDir}`;
  }
  if (tracks(root, rel)) return `${rel}: tracked here; media never are`;
  if (!fs.existsSync(from)) return `${rel}: held, not in the references clone`;
  if (sha256(from) !== hash) return `${rel}: clone copy differs from its hash`;
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.copyFileSync(from, path.join(root, rel));
  return null;
}

/** Copy listed local files (all, or `only`) into the clone after a
 * hash check; the list itself goes too. Throws on any mismatch before
 * writing anything. Returns the repository paths written. */
export function stage(root, refDir, list, only = null) {
  requireClone(refDir);
  const entries = readList(root, list);
  const listed = new Map(entries.map((e) => [e.path, e.hash]));
  const names = only ?? entries.map((e) => e.path);
  const bad = [];
  for (const n of names) {
    const p = path.posix.normalize(n);
    const file = path.join(root, p);
    if (!listed.has(p)) bad.push(`${n}: not in ${list}`);
    else if (!fs.existsSync(file)) bad.push(`${n}: not on disk`);
    else if (sha256(file) !== listed.get(p)) {
      bad.push(`${n}: hash differs from ${list}`);
    }
  }
  if (bad.length) throw new Error(`push refused:\n  ${bad.join('\n  ')}`);
  const out = [...names.map((n) => path.posix.normalize(n)),
    path.relative(root, path.resolve(root, list))];
  for (const p of out) {
    fs.mkdirSync(path.dirname(path.join(refDir, p)), { recursive: true });
    fs.copyFileSync(path.join(root, p), path.join(refDir, p));
  }
  return out;
}

const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a],
  { encoding: 'utf8', maxBuffer: 1 << 26,
    stdio: ['ignore', 'pipe', 'pipe'] });

const gitOk = (dir, ...a) => {
  try { git(dir, ...a); return true; } catch { return false; }
};

const onRemote = (dir) => gitOk(dir, 'fetch', '-q', 'origin', 'main')
  && gitOk(dir, 'merge-base', '--is-ancestor', 'HEAD', 'FETCH_HEAD');

/** The cause of a failed git push, in plain words. */
function pushCause(e) {
  const err = `${e.stderr ?? ''}${e.message}`;
  if (/non-fast-forward|fetch first|\[rejected\]|behind/i.test(err)) {
    return 'rejected: the clone is behind the remote main '
      + '(non-fast-forward); pull the clone, then push again';
  }
  return `failed: ${String(e.stderr || e.message).trim()}`;
}

/** Push HEAD to main (never forced) and confirm the remote holds it. */
function pushMain(refDir) {
  try {
    git(refDir, '-c', 'push.negotiate=true', 'push', 'origin', 'HEAD:main');
  } catch (e) {
    throw new Error(`git push ${pushCause(e)}`);
  }
  if (!onRemote(refDir)) {
    throw new Error('git push finished but the remote main does not '
      + 'contain the pushed commit');
  }
}

/** Stage then commit and push to main. Throws when the push fails or
 * the remote main lacks the commit afterwards. */
export function push(root, refDir, list, trailer, only = null) {
  const files = stage(root, refDir, list, only);
  git(refDir, 'add', '--', ...files);
  if (!git(refDir, 'status', '--porcelain').trim()) {
    if (!onRemote(refDir)) pushMain(refDir);
    return { files, sha: null };
  }
  git(refDir, 'commit', '-m', `Add ${files.length} files from ${list}`
    + (trailer ? `\n\n${trailer}` : ''));
  pushMain(refDir);
  return { files, sha: git(refDir, 'rev-parse', 'HEAD').trim() };
}

/** How to fetch a held picture that is not on disk, or null. */
export function fetchHint(root, file) {
  const rel = path.relative(root, path.resolve(root, file))
    .split(path.sep).join('/');
  for (const l of allLists(root)) {
    if (readList(root, l).some((e) => e.path === rel)) {
      return `${file} is held, not on disk: run `
        + `node tools/references.mjs pull ${l}`;
    }
  }
  return null;
}

/** Held files not on disk: [{path, hint}] with the list to pull. */
export function offDisk(root) {
  const out = [];
  for (const l of allLists(root)) {
    for (const e of readList(root, l)) {
      if (!fs.existsSync(path.join(root, e.path))) {
        out.push({ path: e.path, list: l });
      }
    }
  }
  return out;
}

/** Read a file; when absent and held, the error says how to fetch it. */
export function readHeld(root, file) {
  const abs = path.resolve(root, file);
  if (fs.existsSync(abs)) return fs.readFileSync(abs);
  throw new Error(fetchHint(root, file) ?? `file not found: ${file}`);
}
