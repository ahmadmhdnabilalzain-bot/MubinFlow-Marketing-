// Tasks the system declares as data: documents, order steps, clock jobs,
// runner steps, queue kinds, talks and tools.
import { talkersOf } from './every-task-talkers.mjs';
import {
  bare, blockAt, constBlock, declared, lineAt,
} from './every-task-text.mjs';

const WS = 'packages/worker-service/src';
const HP = 'packages/host-prod/src';
const task = (kind, name, file, line, owners, how, more = {}) =>
  ({ kind, name, file, line, owners, how, ...more });
const lineOf = (text, needle) => lineAt(text, Math.max(0,
  text.indexOf(needle)));

export function documents(src) {
  const file = 'org/artifacts.json';
  const text = src.read(file);
  return src.json(file).artifacts.flatMap((a) => {
    const at = lineOf(text, `"id": "${a.id}"`);
    const one = (kind, who, how) => task(kind, a.id, file, at,
      [who].flat().filter((x) => x !== undefined), how);
    return [one('document-make', a.producer, 'producer'),
      ...(a.signOff ? [one('document-sign-off', a.signOff, 'signOff')] : []),
      ...(a.approval ? [one('document-approve', a.approval.by,
        'approval.by')] : []),
      ...(a.reviewers ?? []).map((r) => task('document-review',
        `${a.id} by ${r}`, file, at, [r], 'reviewers'))];
  });
}

const stepTask = (kind, step, file, text, at, runtime, order) => {
  const seat = runtime.seatOf(order, step);
  return task(kind, step, file, lineAt(text, at), seat ? [seat] : [],
    seat ? 'step-seats.ts seatOf' : 'no seat is declared');
};

export function websiteSteps(src, runtime) {
  const file = `${WS}/order-steps.ts`;
  const text = bare(src.read(file));
  const rows = (table, kind) => {
    const b = constBlock(text, table);
    const re = table === 'HELD_STEPS' ? /"([\w-]+)"/g
      : /"([\w-]+)":\s*say\(/g;
    return [...b.all.matchAll(re)].map((m) => stepTask(kind, m[1], file,
      text, b.at + m.index, runtime, 'website'));
  };
  return [...rows('CLIENT_STEPS', 'website-client-step'),
    ...rows('AUTO_STEPS', 'website-step'),
    ...rows('HELD_STEPS', 'website-held-step')];
}

/** The step the ladder ends on. */
function pushed(src, runtime) {
  const file = `${WS}/logo-order.ts`;
  const text = bare(src.read(file));
  return [...text.matchAll(/ladder\.push\("([\w-]+)"\)/g)].map((m) =>
    stepTask('logo-step', m[1], file, text, m.index, runtime, 'logo'));
}

/** The step tables of the other orders; the logo order's steps are the
 * ladder of `logoState`. */
export function orderSteps(src, runtime) {
  const each = (order, rel, name, re) => {
    const file = `${WS}/${rel}`;
    const text = bare(src.read(file));
    const b = constBlock(text, name);
    return [...b.all.matchAll(re)].map((m) => stepTask(`${order}-step`,
      m[1], file, text, b.at + m.index, runtime, order));
  };
  return [
    ...each('search', 'search-order.ts', 'SEARCH_STEPS',
      /\{\s*id:\s*"([\w-]+)"/g),
    ...each('logo', 'logo-order.ts', 'need', /,\s*"([\w-]+)"\]/g),
    ...pushed(src, runtime),
    ...each('schedule', 'schedule-order.ts', 'STEPS', /\["([\w-]+)"/g),
    ...each('ads', 'ads-order.ts', 'STEPS', /\["([\w-]+)"/g),
  ];
}

/** The line of `file` that names `id`. */
const rowLine = (text, id) => lineAt(text, Math.max(0,
  text.search(new RegExp(`(id|kind): "${id}"`))));

/** The tables as they run: no row is missed for how it is written. */
function tableTasks(src, file, kind, rows, key, per = () => null) {
  const text = src.read(file);
  return rows.map((r) => {
    const owners = ['agent', 'seat', 'owner'].flatMap((k) => r[k] ?? []);
    const many = owners.length ? null : per(r[key]);
    return task(kind, r[key], file, rowLine(text, r[key]), owners,
      owners.length ? 'declared on the row' : many ? 'per unit'
        : 'the row names no agent', many ? { per: many } : {});
  });
}

export const clockJobs = (src, runtime) => tableTasks(src,
  `${WS}/jobs-table.ts`, 'clock-job', runtime.jobs, 'id');

/** Runner steps (`{ id, everyMs }`) and order machines (`{ id, owns }`). */
export function runnerSteps(src) {
  return src.files(HP, '.ts').flatMap((file) => {
    const text = bare(src.read(file));
    // an `agent:` may stand between a step's id and its pace
    const step = new RegExp('\\{\\s*id:\\s*"([\\w-]+)",\\s*'
      + '(?:agent:\\s*"[\\w-]+",\\s*)?(everyMs|owns)', 'g');
    return [...text.matchAll(step)]
      .map((m) => {
        const owners = declared(blockAt(text, m.index), text);
        return task(m[2] === 'owns' ? 'order-machine' : 'runner-step', m[1],
          file, lineAt(text, m.index), owners, owners.length
            ? 'declared on the step' : 'the step names no agent');
      });
  });
}

export const queueKinds = (src, runtime) => tableTasks(src,
  `${HP}/config.ts`, 'queue-kind', runtime.kinds, 'kind', (kind) =>
    (kind === 'agent-run'
      ? 'the agent of the queued task (handlers.ts agentHandler)' : null));

export const alertRules = (src, runtime) => tableTasks(src,
  'packages/watch/src/rules.ts', 'alert-rule', runtime.alertRules, 'id');

const spoken = (s) => ` ${s.toLowerCase().replace(/[^a-z]+/g, ' ')} `;

/** Who a talk's answerer text names. A role word ("the maker") is set
 * when the talk opens: talks.mjs refuses an id that is off the roster. */
export function namedIn(text, agents) {
  const all = spoken(text);
  return agents.filter((a) => [a.id, a.title].some((n) =>
    all.includes(spoken(n)))).map((a) => a.id);
}

/** The ruling of a talk nobody settled: the engine's own rule over every
 * pair of sides the channel can have. */
function ruling(src, runtime, c, line, sides) {
  const picks = [...new Set(sides.opener.flatMap((a) => sides.answerer
    .map((b) => runtime.ruler(a, b))))];
  const how = 'the lowest manager above the two sides '
    + '(marketingTalkRuler)';
  return task('talk-ruling', c.id, 'org/talk-channels.json', line,
    picks.length === 1 ? picks : [], how,
    picks.length > 1 ? { per: 'the two sides', choices: picks } : {});
}

/** The agents a side's text names; every agent where it names a role. */
function sideOf(text, agents) {
  const named = namedIn(text, agents);
  return named.length ? named : agents.map((a) => a.id);
}

export function talkKinds(src, runtime) {
  const file = 'org/talk-channels.json';
  const text = src.read(file);
  const agents = src.json('org/org.json').agents;
  return src.json(file).channels.flatMap((c) => {
    const answerer = c.answerer ?? '';
    const named = namedIn(answerer, agents);
    const bareId = /^[a-z]+(-[a-z]+)+$/.test(answerer);
    const either = named.length > 1 && /\bor\b/.test(answerer);
    const byRole = !named.length && /^(the|each|its|any) /.test(answerer);
    const line = lineOf(text, `"id": "${c.id}"`);
    const both = [ruling(src, runtime, c, line, {
      opener: sideOf(c.opener ?? '', agents),
      answerer: sideOf(answerer, agents) })];
    if (!either && !byRole) {
      return [task('talk', c.id, file, line, named.length ? named
        : bareId ? [answerer] : [], 'answerer of the channel'), ...both];
    }
    const who = either ? { values: named, open: [], lost: [] }
      : talkersOf(src, c.id, runtime.talkers);
    const sound = who.values.length && !who.lost.length;
    return [task('talk', c.id, file, line, [], !sound
      ? `cannot be read: ${who.lost.join('; ') || answerer}` : who.open.length
        ? `any agent: ${who.open.join(', ')} takes every roster id`
        : 'every value the code can pass', sound
      ? { per: answerer, choices: who.values } : {}), ...both];
  });
}

/** Where each topic of a client's support message goes. */
export function supportRoutes(src) {
  const file = 'packages/marketing/src/marketing/services/support-seats.ts';
  const text = bare(src.read(file));
  const b = constBlock(text, 'MARKETING_SUPPORT_ROUTES');
  return [...b.all.matchAll(/\n {2}(\w+): \{/g)].map((m) => {
    const at = b.at + m.index + m[0].length - 1;
    return task('support-topic', m[1], file, lineAt(text, at),
      declared(blockAt(text, at), text), 'seat of the route');
  });
}

/** A tool is held by the agents the runner hands it to. */
export function tools(src, runtime) {
  const file = 'packages/contract/src/marketing-tools.ts';
  const text = bare(src.read(file));
  const b = constBlock(text, 'MARKETING_TOOLS');
  return [...b.all.matchAll(/\n {2}(\w+): \{/g)].map((m) => {
    const holders = runtime.holders[m[1]] ?? [];
    return task('tool', m[1], file, lineAt(text, b.at + m.index + 1), [],
      holders.length ? 'handed by the runner' : 'the runner hands it to none',
      { holders });
  });
}
