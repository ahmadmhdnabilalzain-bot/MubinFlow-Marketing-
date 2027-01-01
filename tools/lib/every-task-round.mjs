// Nobody goes round the doors: every file of packages/, apps/ and tools/,
// at any depth, is read, and a write to a task's store that is not made
// through its door is named. The doors check the agent when they run, so
// the sources need not show it.
import { bare, lineAt } from './every-task-text.mjs';

const DOOR = 'packages/contract/src/marketing-team-door.ts';
// tests, and the probes a test plants, write what they try
const SKIP = new RegExp('(^|/)(node_modules|dist|\\.next|tests?|fixtures'
  + '|talk-probes)/|testkit');
const CODE = /\.(tsx?|mjs|cjs|js|sql)$/;

export const everySource = (src) => ['packages', 'apps', 'tools']
  .flatMap((d) => src.walk(d, SKIP))
  .filter((f) => CODE.test(f) && !/\.d\.m?ts$|every-task/.test(f));

/** Calls that only read a store. */
const READ = /\.(get|list|entry|all)(<[^()]*>)?\(\s*$|\brec\(\s*$/;
/** The name declared, imported or passed on under another name. */
const NAMED = new RegExp('(\\b(const|let)\\s+\\w+(\\s*:\\s*[\\w.]+)?\\s*='
  + '\\s*|\\b(import|export)\\b[^;\'"`()]*[{,]\\s*(type\\s+)?)$');

const PASSED = new RegExp('\\bexport\\s+(?:const|let)\\s+\\w+[^=;\\n]*=\\s*'
  + '(?:TEAM_QUEUE\\b|TEAM_MATTERS\\b|["\'`]senior-queue["\'`])'
  + '|\\bexport\\s*\\{[^}]*\\bTEAM_(?:QUEUE|MATTERS)\\s+as\\b', 'g');

// A name built from two strings ('senior-' + 'queue') is not seen here:
// the store checks the row's agent as it is written, whatever it was
// called. An alias is named where it is exported, so no file that uses
// it elsewhere can have one.
/** Every use of the team's queue that is no read: put, set, update, any
 * verb, a helper the name is handed to, or SQL. */
function teamQueue(file, text) {
  const aliases = [...text.matchAll(new RegExp('\\b(?:const|let)\\s+(\\w+)'
    + '(?:\\s*:\\s*[\\w.]+)?\\s*=\\s*(?:["\'`]senior-queue["\'`]|'
    + 'TEAM_QUEUE\\b|TEAM_MATTERS\\b)', 'g'))].map((m) => m[1]);
  const aka = [...text.matchAll(/\bTEAM_(?:QUEUE|MATTERS)\s+as\s+(\w+)/g)]
    .map((m) => m[1]);
  const names = ['["\'`]senior-queue["\'`]',
    // reached through a namespace
    '(?<=[\\w\\]]\\.)TEAM_QUEUE\\b',
    ...['TEAM_QUEUE', 'TEAM_MATTERS', ...aliases, ...aka]
      .map((n) => `(?<![\\w.])${n}\\b`)].join('|');
  const used = [...text.matchAll(new RegExp(names, 'g'))].filter((m) => {
    const before = text.slice(Math.max(0, m.index - 300), m.index);
    const declared = /^\s*(=(?!=)|:\s*[\w.]+\s*=)/
      .test(text.slice(m.index + m[0].length));
    return !declared && !READ.test(before) && !NAMED.test(before)
      && !/\bas\s+$/.test(before);
  });
  const sql = [...text.matchAll(/svc\/senior-queue(?![\w-])/g)];
  // the name passed on under another one hides every later use
  const passed = [...text.matchAll(PASSED)];
  return [...used, ...sql, ...passed].map((m) => ['the team queue', m.index]);
}

/** The files that may write a held list (held-list.mjs): each builds its
 * rows with heldRow, or only takes rows off or changes what is there. */
const HELD_WRITERS = ['floor-hold', 'held-file', 'held-list', 'held-rows',
  'people-takes', 'talk-release', 'talk-row', 'team-gap', 'team-rows']
  .map((n) => `tools/lib/${n}.mjs`);

/** A held.json written by hand, or any row pushed onto approvals. */
const BY_HAND = [/writeFile(?:Sync)?\([^;]{0,120}held\.json/g,
  /approvals[\w?.\s=\[\]()]{0,20}\.push\(/g];

function heldRows(file, text) {
  const lists = (/\bwriteList\b[^;]*from\s+['"][^'"]*held-list(\.mjs)?['"]/
    .test(text)
    || /(?:\bas\s+\w+\s+from|\bimport\()\s*['"][^'"]*held-list(\.mjs)?['"]/
    .test(text)) && !HELD_WRITERS.includes(file)
    ? [/\bwriteList\b/.exec(text)].filter(Boolean) : [];
  const pushed = file === 'tools/lib/held-row.mjs' ? []
    : [...text.matchAll(/approvals[^;]{0,80}kind:\s*['"]held['"]/g)];
  const hand = HELD_WRITERS.includes(file) ? []
    : BY_HAND.flatMap((re) => [...text.matchAll(re)]);
  return [...lists, ...pushed, ...hand]
    .map((m) => ['the held rows', m.index]);
}

/** The queue's table is filled by its own package; a unit is enqueued on
 * it only by the host's door, and by its simulations. */
const ENQUEUE = ['packages/host-prod/src/queue.ts',
  'packages/queue/src/sim/day.ts', 'tools/lib/load-engine.mjs'];

const WHOLE = new RegExp('import\\s*\\*\\s*as\\s+(\\w+)\\s+from\\s*'
  + '["\'][^"\']*(?:marketing-queue|queue/src)', 'g');

function units(file, text) {
  const rows = file.startsWith('packages/queue/src/') ? []
    : [...text.matchAll(/insert\s+into\s+queue_units/gi)];
  const own = /^packages\/queue\/src\/|^packages\/road\//.test(file)
    || ENQUEUE.includes(file);
  const direct = own || !/marketing-queue|queue\/src/.test(text) ? []
    : [...text.matchAll(/import\s*\{[^}]*(?<![\w])enqueue(?![\w])[^}]*\}/g)];
  const late = own ? []
    : [...text.matchAll(/import\(\s*['"][^'"]*marketing-queue['"]/g)];
  // the whole queue under one name, then its enqueue
  const whole = own ? [] : [...text.matchAll(WHOLE)].flatMap((m) =>
    [...text.matchAll(new RegExp(`\\b${m[1]}\\.enqueue\\b`, 'g'))]);
  return [...rows, ...direct, ...late, ...whole]
    .map((m) => ['the work queue', m.index]);
}

/** `alarm` and `action` records are read by their schema as they are
 * stored, which refuses another owner; the store's table is the door. */
function records(file, text) {
  return [...text.matchAll(/insert\s+into\s+marketing_(?:records|store)/gi)]
    .filter(() => !file.startsWith('packages/host-pg/'))
    .map((m) => ['the records', m.index]);
}

export function goneRound(src, files = everySource(src)) {
  return files.filter((f) => f !== DOOR).flatMap((file) => {
    const text = bare(src.read(file));
    return [teamQueue, heldRows, units, records]
      .flatMap((read) => read(file, text))
      .map(([store, at]) => `${store}: ${file}:${lineAt(text, at)}`);
  });
}
