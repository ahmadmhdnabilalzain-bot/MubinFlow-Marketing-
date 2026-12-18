// LEDGER 4nx: media move between this checkout and the references clone
// only when the hash in the list says so; every held path is ignored.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { allLists, fetchHint, offDisk, parseList, pull, push, readHeld,
  readList, stage } from './lib/references.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REAL = path.resolve(HERE, '..');
const sum = (b) => crypto.createHash('sha256').update(b).digest('hex');
const put = (root, rel, body) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), body);
};

/** A checkout with a one-file list, and a clone holding the file. */
function rig(body = 'picture') {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'refs-'));
  const root = path.join(t, 'main'), ref = path.join(t, 'refs');
  fs.mkdirSync(path.join(ref, '.git'), { recursive: true });
  put(root, 'lab/x/a.sha256', `${sum(body)}  shots/a.png\n`);
  put(ref, 'lab/x/shots/a.png', body);
  return { root, ref };
}
const never = () => false;

test('4nx: pull copies a file whose hash matches its list', () => {
  const { root, ref } = rig();
  const r = pull(root, ref, ['lab/x/a.sha256'], never);
  assert.deepEqual(r.copied, ['lab/x/shots/a.png']);
  assert.equal(fs.readFileSync(path.join(root, 'lab/x/shots/a.png'),
    'utf8'), 'picture');
});

test('4nx: pull refuses a changed file and copies nothing', () => {
  const { root, ref } = rig();
  put(ref, 'lab/x/shots/a.png', 'swapped');
  const r = pull(root, ref, ['lab/x/a.sha256'], never);
  assert.equal(r.copied.length, 0);
  assert.match(r.refused[0], /hash differs/);
  assert.ok(!fs.existsSync(path.join(root, 'lab/x/shots/a.png')));
});

test('4nx: pull never writes into a tracked path', () => {
  const { root, ref } = rig();
  const r = pull(root, ref, ['lab/x/a.sha256'], () => true);
  assert.match(r.refused[0], /tracked here/);
  assert.ok(!fs.existsSync(path.join(root, 'lab/x/shots/a.png')));
});

test('4nx: pull reports a file the clone lacks', () => {
  const { root, ref } = rig();
  fs.rmSync(path.join(ref, 'lab/x/shots/a.png'));
  const r = pull(root, ref, ['lab/x/a.sha256'], never);
  assert.deepEqual(r.missing, ['lab/x/shots/a.png']);
});

test('4nx: push refuses an unlisted file', () => {
  const { root, ref } = rig();
  put(root, 'lab/x/shots/b.png', 'other');
  assert.throws(() => stage(root, ref, 'lab/x/a.sha256',
    ['lab/x/shots/b.png']), /not in lab\/x\/a.sha256/);
  assert.ok(!fs.existsSync(path.join(ref, 'lab/x/shots/b.png')));
});

test('4nx: push refuses a changed file and writes nothing', () => {
  const { root, ref } = rig();
  put(root, 'lab/x/shots/a.png', 'edited');
  fs.rmSync(path.join(ref, 'lab/x/shots/a.png'));
  assert.throws(() => stage(root, ref, 'lab/x/a.sha256'),
    /hash differs/);
  assert.ok(!fs.existsSync(path.join(ref, 'lab/x/shots/a.png')));
});

test('4nx: push stages a good file and its list, then commits', () => {
  const { root, ref } = rig();
  fs.rmSync(path.join(ref, 'lab/x/shots/a.png'));
  put(root, 'lab/x/shots/a.png', 'picture');
  const g = (...a) => execFileSync('git', ['-C', ref, ...a],
    { encoding: 'utf8' });
  fs.rmSync(path.join(ref, '.git'), { recursive: true });
  g('init', '-q', '-b', 'main');
  g('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q',
    '--allow-empty', '-m', 'root');
  const bare = path.join(path.dirname(ref), 'bare.git');
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
  g('remote', 'add', 'origin', bare);
  g('config', 'user.name', 't'); g('config', 'user.email', 't@t');
  const r = push(root, ref, 'lab/x/a.sha256', 'Claude-Session: s');
  assert.deepEqual(r.files, ['lab/x/shots/a.png', 'lab/x/a.sha256']);
  assert.match(g('log', '-1', '--format=%B'), /Claude-Session: s/);
  assert.equal(execFileSync('git', ['-C', bare, 'rev-parse', 'main'],
    { encoding: 'utf8' }).trim(), r.sha);
});

test('4nx: a missing clone gives a clear error', () => {
  const { root } = rig();
  const none = path.join(root, 'no-such-clone');
  assert.throws(() => pull(root, none, ['lab/x/a.sha256'], never),
    /no references clone at .*no-such-clone/);
  assert.throws(() => stage(root, none, 'lab/x/a.sha256'),
    /no references clone/);
});

test('4nx: list paths resolve and may not leave the repository', () => {
  const h = 'a'.repeat(64);
  assert.equal(parseList(`${h}  lab/y/b.png`, 'lab/x/a.sha256')[0].path,
    'lab/y/b.png');
  assert.equal(parseList(`${h}  p/b.png`, 'lab/x/a.sha256')[0].path,
    'lab/x/p/b.png');
  assert.throws(() => parseList(`${h}  ../../../etc/x`,
    'lab/x/a.sha256'), /leaves the repository/);
  assert.throws(() => parseList('nothex  p', 'l'), /not "<sha256>/);
});

test('4nx: a missing held file says how to fetch it', () => {
  const { root } = rig();
  assert.match(fetchHint(root, 'lab/x/shots/a.png'),
    /node tools\/references\.mjs pull lab\/x\/a\.sha256/);
  assert.throws(() => readHeld(root, 'lab/x/shots/a.png'),
    /node tools\/references\.mjs pull lab\/x\/a\.sha256/);
  assert.throws(() => readHeld(root, 'lab/x/other.png'),
    /file not found/);
});

test('4nx: every path in every lab list is git-ignored', () => {
  const lists = allLists(REAL);
  assert.ok(lists.length >= 3);
  const paths = lists.flatMap((l) => readList(REAL, l).map((e) => e.path));
  const out = execFileSync('git', ['check-ignore', '--no-index',
    '--stdin'], { cwd: REAL, encoding: 'utf8', maxBuffer: 1 << 26,
    input: paths.join('\n') }).split('\n').filter(Boolean);
  const ignored = new Set(out);
  assert.deepEqual(paths.filter((p) => !ignored.has(p)), []);
});

test('4nx: held files off disk are listed with the list to pull', () => {
  const { root, ref } = rig();
  assert.deepEqual(offDisk(root), [{ path: 'lab/x/shots/a.png',
    list: 'lab/x/a.sha256' }]);
  pull(root, ref, ['lab/x/a.sha256'], never);
  assert.deepEqual(offDisk(root), []);
});

/** A clone with a bare remote; `behind` leaves the clone one commit
 * behind the remote main. */
function remoteRig(behind) {
  const { root, ref } = rig();
  fs.rmSync(path.join(ref, 'lab/x/shots/a.png'));
  put(root, 'lab/x/shots/a.png', 'picture');
  const g = (d, ...a) => execFileSync('git', ['-C', d, ...a],
    { encoding: 'utf8' });
  fs.rmSync(path.join(ref, '.git'), { recursive: true });
  g(ref, 'init', '-q', '-b', 'main');
  g(ref, 'config', 'user.name', 't'); g(ref, 'config', 'user.email', 't@t');
  g(ref, 'commit', '-q', '--allow-empty', '-m', 'root');
  const bare = path.join(path.dirname(ref), 'bare.git');
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
  g(ref, 'remote', 'add', 'origin', bare);
  g(ref, 'push', '-q', 'origin', 'main');
  if (behind) {
    const other = path.join(path.dirname(ref), 'other');
    execFileSync('git', ['clone', '-q', bare, other]);
    g(other, 'config', 'user.name', 't');
    g(other, 'config', 'user.email', 't@t');
    g(other, 'commit', '-q', '--allow-empty', '-m', 'ahead');
    g(other, 'push', '-q', 'origin', 'main');
  }
  return { root, ref, bare };
}

test('4nx: a rejected push throws and names the cause', () => {
  const { root, ref, bare } = remoteRig(true);
  assert.throws(() => push(root, ref, 'lab/x/a.sha256', ''),
    /git push rejected: .*behind the remote main/);
  const main = execFileSync('git', ['-C', bare, 'log', '--format=%s',
    'main'], { encoding: 'utf8' });
  assert.ok(!/Add 2 files/.test(main), 'the remote took nothing');
});

test('4nx: a good push is confirmed on the remote main', () => {
  const { root, ref, bare } = remoteRig(false);
  const r = push(root, ref, 'lab/x/a.sha256', '');
  assert.equal(execFileSync('git', ['-C', bare, 'rev-parse', 'main'],
    { encoding: 'utf8' }).trim(), r.sha);
});

test('4nx: nothing new still fails when the remote lacks HEAD', () => {
  const { root, ref } = remoteRig(false);
  const g = (...a) => execFileSync('git', ['-C', ref, ...a],
    { encoding: 'utf8' });
  stage(root, ref, 'lab/x/a.sha256');
  g('add', '-A'); g('commit', '-q', '-m', 'local only');
  g('remote', 'set-url', 'origin', path.join(ref, 'missing.git'));
  assert.throws(() => push(root, ref, 'lab/x/a.sha256', ''),
    /git push failed/);
});
