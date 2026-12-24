// A proof says which session made it and the commit it stands in; git is
// asked whether that is so.
import { execFileSync } from 'node:child_process';

const TRAILER = '%(trailers:key=Claude-Session,valueonly)';

const git = (root, args, raw) => {
  const out = execFileSync('git', ['-C', root, ...args], {
    encoding: raw ? 'buffer' : 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 16 * 1024 * 1024 });
  return raw ? out : out.trim();
};

/** git's answer, or null when it says no. That there is no repository at
 * all is an error, never a "no". `{ raw: true }` gives the bytes. */
export function ask(root, ...args) {
  const { raw = false } = typeof args.at(-1) === 'object' ? args.pop() : {};
  try {
    return git(root, args, raw);
  } catch (error) {
    git(root, ['rev-parse', '--git-dir']);
    if (error.status === undefined) throw error;
    return null;
  }
}

const sessions = (text) => text.split('\n').map((u) => u.split('/').pop())
  .filter(Boolean);

/** The commit a committed file was last written in, and its session. */
export function standing(root, rel) {
  const found = ask(root, 'log', '-1', '--no-merges',
    `--format=%H%n${TRAILER}`, '--', rel);
  const [commit = '', ...made] = (found ?? '').split('\n');
  return { commit, session: sessions(made.join('\n'))[0] ?? '' };
}

/** Why the named session and commit do not hold for `rel`, or ''. */
export function originFault(root, rel, { commit, session }) {
  const now = ask(root, 'hash-object', '--', rel);
  if (!/^[0-9a-f]{40}$/.test(commit ?? '')) return 'names no commit';
  if (!session) return 'names no session';
  if (ask(root, 'merge-base', '--is-ancestor', commit, 'HEAD') === null) {
    return 'names a commit that is not in this history';
  }
  if (ask(root, 'rev-parse', `${commit}:${rel}`) !== now) {
    return 'does not stand in the commit it names';
  }
  const trailers = git(root, ['log', '-1', `--format=${TRAILER}`, commit]);
  if (!sessions(trailers).includes(session)) {
    return 'was not made by the session it names';
  }
  return '';
}
