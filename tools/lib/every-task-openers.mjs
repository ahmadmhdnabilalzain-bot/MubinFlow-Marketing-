// The roads by which running code opens a task, read at their lowest
// point, where the record is written: a row on the team's queue, an
// alarm, a task for an agent, a queued unit, a step named in a tool.
import { bare, blockAt, lineAt, stringEnd }
  from './every-task-text.mjs';

const task = (kind, file, line, how, who) =>
  ({ kind, name: `${kind}@${file}:${line}`, file, line, how, ...who });
const DEF = /(?:function|const)\s+$/;

/** The running code: every package's and the web app's sources. */
export function code(src) {
  // road is the scenario harness and queue the queue itself
  const packs = src.walk('packages')
    .filter((f) => /^packages\/[\w-]+\/src\//.test(f))
    .filter((f) => !/^packages\/(road|queue)\//.test(f));
  const tools = src.walk('tools', /(^|\/)(node_modules|fixtures|tests)\//)
    .filter((f) => !/every-task|scenario|seat-sees/.test(f));
  return [...packs, ...src.walk('apps/web/src'), ...tools]
    .filter((f) => /\.(ts|tsx|mjs)$/.test(f) && !/testkit|\.d\.m?ts$/.test(f));
}

/** The arguments of the call whose `(` is at `at`, split at its commas. */
function argsAt(text, at) {
  const all = blockAt(text, at).all.slice(1, -1);
  const out = [''];
  let depth = 0;
  for (let i = 0; i < all.length; i += 1) {
    const c = all[i];
    if (c === '"' || c === "'" || c === '`') {
      const end = stringEnd(all, i);
      out[out.length - 1] += all.slice(i, end + 1);
      i = end;
      continue;
    }
    if ('{[('.includes(c)) depth += 1;
    else if ('}])'.includes(c)) depth -= 1;
    else if (c === ',' && depth === 0) { out.push(''); continue; }
    out[out.length - 1] += c;
  }
  return out.map((a) => a.trim()).filter((a, i, l) => a || i < l.length - 1);
}

const literals = (s) => [
  ...s.matchAll(/(?<![=!]\s*)["'`]([a-z]+(?:-[a-z]+)*)["'`]/g)]
  .map((m) => m[1]);
const constant = (text, name) => new RegExp(
  `\\bconst ${name}\\b[^=;]*=\\s*["']([\\w-]+)["']`).exec(text)?.[1];

/** Who a piece of source names for the task: its ids, or the expression
 * that carries the id at run time; null when it names neither. */
function named(expr, text) {
  if (literals(expr).length) return { owners: literals(expr) };
  const set = /^[A-Z_]+$/.test(expr) && constant(text, expr);
  if (set) return { owners: [set] };
  return { owners: [], per: expr };
}
function keyed(part, text) {
  // `seat: <expression>`, or the shorthand `seat,`
  const value = /\s*:\s*([^,}\n]+(?:\n\s*[?:][^,}\n]+)*)/.source;
  const key = String.raw`(?<![\w.])(?:seat|agent)`;
  const m = new RegExp(`${key}(?:${value}|(?=\\s*[,}]))`).exec(part);
  if (m) return named((m[1] ?? 'seat').trim(), text);
  // a spread of a helper of the same file that writes the seat
  for (const [, name] of part.matchAll(/\.\.\.(\w+)\b/g)) {
    const at = text.indexOf(`const ${name} =`);
    const hit = at >= 0
      && /(?<![\w.])seat:\s*["']([\w-]+)["']/.exec(text.slice(at, at + 400));
    if (hit) return { owners: [hit[1]] };
  }
  return null;
}

const calls = (text, re) => [...text.matchAll(re)]
  .filter((m) => !DEF.test(text.slice(0, m.index)));

/** `fileMatter` and `stoppedMatter`: each row names its own seat, or it
 * has none. The schedule's records are written by one function. */
function filed(src, file, text) {
  if (file.endsWith('/schedule-post-matter.ts')) return [];
  const own = text.includes('"./schedule-post-matter"');
  return calls(text, /(?<![\w.])(?:fileMatter|stoppedMatter)\(/g).map((m) => {
    const open = m.index + m[0].length - 1;
    const last = argsAt(text, open).at(-1) ?? '';
    const who = own ? { owners: scheduled(src) }
      : keyed(blockAt(text, open).all, text) ?? (/^\{/.test(last)
        ? { owners: [] }
        : { owners: [], per: `the matter ${last} its caller passes` });
    return task('team-row', file, lineAt(text, m.index), own
      ? 'seat of the schedule-hold record' : 'seat of the matter', who);
  });
}
const scheduled = (src) => literals(/\bseat:\s*"[\w-]+"/.exec(src.read(
  'packages/worker-service/src/schedule-post-matter.ts'))?.[0] ?? '');

/** A row opened through the team queue's door (contract). */
function written(src, file, text) {
  if (/\/(team-matter|marketing-team-door)\.ts$/.test(file)) return [];
  return calls(text, /(?<![\w.])openTeamRow(?:Once)?\(/g).map((m) => {
    const open = m.index + m[0].length - 1;
    const row = argsAt(text, open)[2] ?? '';
    return task('team-row', file, lineAt(text, m.index),
      'seat of the row written', keyed(row, text) ?? { owners: [] });
  });
}

/** The held alarm's owner is its eighth argument: there is no default.
 * HELD_TO is the one constant held rows and their alarms share. */
function alarms(src, file, text) {
  const set = src.read('tools/lib/held-to.mjs');
  const to = /HELD_TO = '([\w-]+)'/.exec(set)?.[1];
  const held = calls(text, /(?<![\w.])marketingHeldAlarm\(/g).map((m) => {
    const owner = argsAt(text, m.index + m[0].length - 1)[7];
    return task('alarm', file, lineAt(text, m.index), 'owner of the alarm',
      !owner || owner === 'undefined' ? { owners: [] }
        : owner === 'HELD_TO' ? { owners: [to].filter(Boolean) }
          : named(owner, text));
  });
  if (file.endsWith('/talks-held.ts')) return held;
  return [...held, ...calls(text, /\bMarketingAlarm\.parse\(/g).map((m) => {
    const all = blockAt(text, m.index + m[0].length - 1).all;
    const owner = /\bowner:\s*([^,}\n]+)/.exec(all)?.[1];
    return task('alarm', file, lineAt(text, m.index), 'owner of the alarm',
      owner ? named(owner.trim(), text) : { owners: [], per:
        'the owner of the alarm it builds on' });
  })];
}

/** The agent written by the function `made`, in `text` or in the file
 * beside it that `text` takes it from. */
function builderAgent(made, text, src, file) {
  const from = new RegExp(`import \\{[^}]*\\b${made}\\b[^}]*\\}`
    + '\\s*from\\s*["\']\\.\\/([\\w-]+)["\']').exec(text)?.[1];
  const home = from
    ? src.read(`${file.slice(0, file.lastIndexOf('/'))}/${from}.ts`) : text;
  const at = home.lastIndexOf(`const ${made} = (`);
  const open = at < 0 ? -1 : home.indexOf('({', at);
  const agent = open < 0 ? undefined
    : /\bagent:\s*["']([\w-]+)["']/.exec(blockAt(home, open + 1).all)?.[1];
  return agent ? { owners: [agent] } : undefined;
}

/** The agent of a row built by a function: called where the row is
 * written, or above it. */
function builtBy(row, text, before, src, file) {
  const here = /^(\w+)\(/.exec(row)?.[1];
  if (here) return builderAgent(here, text, src, file);
  if (!/^\w+$/.test(row)) return undefined;
  // the nearest `row` above the call: a file may name many so
  const re = new RegExp(`\\bconst ${row}\\b[^;]*?\\b(\\w+)\\(`, 'g');
  const made = [...text.matchAll(re)]
    .filter((m) => m.index + m[0].length <= before).at(-1)?.[1];
  return made ? builderAgent(made, text, src, file) : undefined;
}

/** A task record made for an agent. */
function agentTasks(src, file, text) {
  return calls(text, /\.create\(\s*[^,()]+,\s*["']task["']\s*,/g).map((m) => {
    const row = argsAt(text, text.indexOf('(', m.index))[2] ?? '';
    return task('seat-task', file, lineAt(text, m.index), 'agent of the task',
      keyed(row, text)
        ?? builtBy(row.trim(), text, m.index, src, file)
        ?? { owners: [], per: `the agent of ${row}` });
  });
}

/** A unit put on the queue: its kind's agent (config.ts). */
function units(src, file, text) {
  const kinds = bare(src.read('packages/host-prod/src/config.ts'));
  const agentOf = (kind) => new RegExp(
    `kind: "${kind}",[^}]*?agent:\\s*"([\\w-]+)"`).exec(kinds)?.[1];
  return calls(text, /\.enqueue\(\s*(?=\{|\w+UnitOf\()/g).map((m) => {
    const all = blockAt(text, text.indexOf('(', m.index)).all;
    const kind = /\bkind:\s*"([\w-]+)"/.exec(all)?.[1];
    const who = kind && kind !== 'agent-run'
      ? { owners: [agentOf(kind)].filter(Boolean) }
      : { owners: [], per: kind ? 'the agent of the queued task'
        : 'the agent of the unit\'s kind' };
    return task('queued-unit', file, lineAt(text, m.index),
      kind ? `agent of the kind ${kind} (config.ts)` : 'kind passed in', who);
  });
}

/** A step a tool runs under a seat it names. */
function toolSteps(src, file, text) {
  const id = String.raw`['"]([\w-]+)['"]`;
  const re = new RegExp(
    String.raw`\bstep:\s*${id},\s*(?:role|seat):\s*${id}`, 'g');
  return calls(text, re).map((m) => task('tool-step', file,
    lineAt(text, m.index), `step ${m[1]} of the tool`, { owners: [m[2]] }));
}

/** An alert written to the book, or through `tellTeam` of stopped.ts. */
function alerts(src, file, text) {
  const tells = /\/stopped\.ts$/.test(file)
    || /\btell(?:Team|Work)\b[^;]*from\s+"\.\/stopped"/.test(text);
  const re = new RegExp('\\bbook\\.put\\(\\{|\\bsettle\\(o\\.book, \\{|'
    + 'rule: "task-digest",'
    + (tells ? '|\\btell(?:Team|Work)\\(h, ' : ''), 'g');
  return calls(text, re).map((m) => {
    const rest = text.slice(m.index, m.index + 300);
    const own = m[0].startsWith('tell')
      ? /^tell(?:Team|Work)\(h,\s*"([\w-]+)"/.exec(rest)
      : /\bagent:\s*"([\w-]+)"/.exec(rest);
    return task('alert', file, lineAt(text, m.index), 'agent of the alert',
      own ? { owners: [own[1]] }
        : { owners: [], per: 'the agent its writer passes' });
  });
}

export function openers(src) {
  const readers = [filed, written, alarms, agentTasks, units, toolSteps,
    alerts];
  return code(src).flatMap((file) => {
    const text = bare(src.read(file));
    return readers.flatMap((read) => read(src, file, text));
  });
}
