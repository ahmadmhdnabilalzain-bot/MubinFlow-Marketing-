// Where one agent reaches another (org/talk-channels.json). The scan reads
// the code for the calls that make a task for another agent or hand one
// agent's output to a model seat; every file that has one is on the
// list, in a channel's row or in `noTalk` with why it is none.
import fs from 'node:fs';
import path from 'node:path';

export const MARKERS = [
  // a model seat is called
  /\b(generateWith|seatJson|seatRepaired|seatAsk|askAgain|askSeat)\(/,
  /\b(askJudge|runSeat|claudeAsk|askClaude)\(/,
  /\b(ask|judge|review|read)\(\{[^}]*\b(model|system|seat)\b/,
  /\.ask\(\{|\bask\(\{\s*$/,
  // a task is made for an agent, or a tool host is opened for one
  /\bcreate\([^,]+,\s*["']task["']/,
  /\bmakeTasks\(|forRun\(/,
];
const SKIP = /\.test\.|\/tests\/|\.d\.ts$|fixtures|scenario|-cases\.mjs$/;

const calls = (text) => text.split('\n')
  .some((line) => MARKERS.some((m) => m.test(line)));

function walk(dir, ext, out) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, out);
    else if (e.name.endsWith(ext)) out.push(p);
  }
  return out;
}

/** The files of the tree that reach an agent, from the root, sorted. */
export function talkSites(root) {
  const files = walk(path.join(root, 'tools'), '.mjs', []);
  const packs = path.join(root, 'packages');
  for (const p of fs.existsSync(packs) ? fs.readdirSync(packs) : []) {
    walk(path.join(packs, p, 'src'), '.ts', files);
  }
  return files.map((f) => path.relative(root, f).split(path.sep).join('/'))
    .filter((f) => !SKIP.test(f)
      && calls(fs.readFileSync(path.join(root, f), 'utf8')))
    .sort();
}

const words = (v) => (Array.isArray(v) ? v.join(' ') : v ?? '').trim();

function rowFaults(list, row, root) {
  const out = [];
  for (const k of ['opener', 'answerer', 'confirm']) {
    if (words(row[k]) === '') out.push(`${row.id}: no ${k}`);
  }
  if (!words(list.gates?.[row.gate])) out.push(`${row.id}: no gate`);
  if (!['app', 'tools'].includes(row.road)) out.push(`${row.id}: no road`);
  for (const f of row.sites ?? []) {
    if (!fs.existsSync(path.join(root, f))) {
      out.push(`${row.id}: ${f} is not there`);
    }
  }
  return out;
}

/** What is wrong with the list against the tree; [] when nothing is. */
export function listFaults(list, root) {
  const out = list.channels.flatMap((r) => rowFaults(list, r, root));
  const rowed = new Set(list.channels.flatMap((r) => r.sites ?? []));
  const none = new Set(list.noTalk.flatMap((n) => n.files));
  for (const n of list.noTalk) {
    if (words(n.why) === '') out.push('noTalk: a group with no why');
    for (const f of n.files) {
      if (rowed.has(f)) out.push(`${f}: in a row and in noTalk`);
      if (!fs.existsSync(path.join(root, f))) out.push(`${f}: not there`);
    }
  }
  for (const f of talkSites(root)) {
    if (!rowed.has(f) && !none.has(f)) {
      out.push(`${f}: reaches an agent and is not on the list`);
    }
  }
  return out;
}

/** The rows whose confirmation is not built. A built row is proven
 * only by a probe that runs the channel: tools rows by
 * tools/talk-probes/<id>.mjs (talk-channels.test.mjs), app rows by the
 * marketing suite's talk-channels.test.ts. */
export function unbuilt(list, root) {
  return list.channels.filter((r) => r.built !== true
    || (r.road === 'tools' && !fs.existsSync(probeFile(root, r.id))))
    .map((r) => r.id);
}

export const probeFile = (root, id) =>
  path.join(root, 'tools', 'talk-probes', `${id}.mjs`);
