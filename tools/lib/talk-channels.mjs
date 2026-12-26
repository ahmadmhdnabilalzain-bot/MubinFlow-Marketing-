// Where one agent reaches another (org/talk-channels.json). The scan reads
// the code for the calls that make a task for another agent or hand one
// agent's output to a model seat; every file that has one is on the
// list, in a channel's row or in `noTalk` with why it is none.
import fs from 'node:fs';
import path from 'node:path';

// The scan is by structure: a file that imports a door to a model, takes
// one by injection, or makes a task for an agent is a site.
// claude-pair holds only the two model names: it is no door.
const DOORS = '(?:claude-(?!pair\\b)[\\w-]+|model-ask|model-door'
  + '|study-claude|judge-seat'
  + '|film-bar-door|gemini-door|gemini-role|motion-gemini|gen-loop'
  + '|gen-loop-ports|gen-loop-session|gen-loop-chat)';
export const MARKERS = [
  // a door is imported: our own, the runner or the vendor's package
  new RegExp('(?:from\\s+|import\\s*\\(\\s*)[\'"](?:[^\'"]*\\/)?' + DOORS
    + '(?:\\.[mc]?[jt]s)?[\'"]'),
  /['"](?:@payroll\/runner|@anthropic-ai\/[\w-]+)['"]/,
  // a door taken by injection: a seam named or called
  /\b(claudeAsk|modelAsk)\b/,
  /\b(deps|opts|options|o|d|env|ports|cfg|ctx|p|x|s|io|seams)\??\.ask\b/,
  /(?<![.\w'"`/-])ask\s*\(/,
  /[{(]\s*(?:\w+\s*,\s*)*ask\s*(?:[,}=)]|:\s*\w*[Aa]sk)/,
  /\bask\s*\?\?|\?\?\s*ask\b/,
  // a model seat is called
  /\b(generateWith|seatJson|seatRepaired|seatAsk|askAgain|askSeat)\(/,
  /\b(askJudge|runSeat|askClaude)\(/,
  /\b(ask|judge|review|read)\(\{[^}]*\b(model|system|seat)\b/,
  // the seat command is run, or the Google door is called: no import of a
  // door above need show either
  /['"`](?:[^'"`]*\/)?claude-seat\.mjs['"`]/,
  /\b(geminiFetch|throughDoor)\(/,
  // a task is made for an agent, or a tool host is opened for one
  /\bcreate\([^,]+,\s*["']task["']/,
  /\bmakeTasks\(|forRun\(/,
];
const SKIP = new RegExp('\\.(test|spec)\\.|/(tests?|__tests__|fixtures)/'
  + '|\\.d\\.[mc]?ts$');
const CODE = /\.(mjs|cjs|js|ts|tsx|mts)$/;
const BUILT = new Set(['node_modules', '.next', 'dist', 'out', 'coverage',
  '.turbo']);
const COMMENT = /^\s*(\/\/|\*|\/\*)/;

/** True where a line of code, not a comment, reaches a model or agent. */
export const reaches = (text) => text.split('\n')
  .some((l) => !COMMENT.test(l) && MARKERS.some((m) => m.test(l)));

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (BUILT.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (CODE.test(e.name)) out.push(p);
  }
  return out;
}

/** The files of the tree that reach an agent, from the root, sorted. */
export function talkSites(root) {
  return ['tools', 'packages', 'apps']
    .flatMap((d) => walk(path.join(root, d), []))
    .map((f) => path.relative(root, f).split(path.sep).join('/'))
    .filter((f) => !SKIP.test(f)
      && reaches(fs.readFileSync(path.join(root, f), 'utf8')))
    .sort();
}

const words = (v) => (Array.isArray(v) ? v.join(' ') : v ?? '').trim();

function rowFaults(list, row, root) {
  const out = [];
  for (const k of ['opener', 'answerer', 'confirm']) {
    if (words(row[k]) === '') out.push(`${row.id}: no ${k}`);
  }
  if (!words(list.gates?.[row.gate])) out.push(`${row.id}: no gate`);
  // fewer than three rounds only where the client waits, or none where
  // the answer is a decision already made; either way the row says why
  if (row.rounds !== undefined && (![0, 1, 2, 3].includes(row.rounds)
    || words(row.roundsWhy) === '')) out.push(`${row.id}: bad rounds`);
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
