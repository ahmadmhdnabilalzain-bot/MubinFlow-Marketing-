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

/** The website order: a step that is a document is its producer's; a
 * step of step-agents.ts is the agent named there. */
export function websiteSteps(src) {
  const file = `${WS}/order-steps.ts`;
  const text = bare(src.read(file));
  const made = Object.fromEntries(src.json('org/artifacts.json').artifacts
    .map((a) => [a.id, a.producer]));
  const named = bare(src.read('packages/marketing/src/marketing/services/'
    + 'step-agents.ts'));
  const table = constBlock(named, 'MARKETING_STEP_AGENTS').all;
  const agentOf = (step) => made[step] ?? new RegExp(
    `["\\s]${step}"?:\\s*\\{[^}]*agent:\\s*"([^"]+)"`).exec(table)?.[1];
  const rows = (table_, kind) => {
    const b = constBlock(text, table_);
    const re = table_ === 'HELD_STEPS' ? /"([\w-]+)"/g
      : /"([\w-]+)":\s*say\(/g;
    return [...b.all.matchAll(re)].map((m) => {
      const who = agentOf(m[1]);
      return task(kind, m[1], file, lineAt(text, b.at + m.index),
        who ? [who] : [], who ? (made[m[1]] ? 'producer of the document'
          : 'step-agents.ts') : 'no document and no step agent');
    });
  };
  return [...rows('CLIENT_STEPS', 'website-client-step'),
    ...rows('AUTO_STEPS', 'website-step'),
    ...rows('HELD_STEPS', 'website-held-step')];
}

function agentsOf(text, name, step) {
  if (!text.includes(`const ${name}_AGENTS`)) return [];
  const table = constBlock(text, `${name}_AGENTS`).all;
  const re = new RegExp(`(?<![\\w-])"?${step}"?:\\s*"([^"]+)"`, 'g');
  return [...table.matchAll(re)].map((m) => m[1]);
}

/** The step tables of the other orders. */
export function orderSteps(src) {
  const out = [];
  const each = (rel, name, kind, re) => {
    const file = `${WS}/${rel}`;
    const text = bare(src.read(file));
    const b = constBlock(text, name);
    for (const m of b.all.matchAll(re)) {
      const at = b.at + m.index;
      // a list of bare names declares its agents in `<name>_AGENTS`
      const owners = m[0].startsWith('{')
        ? declared(blockAt(text, at), text) : agentsOf(text, name, m[1]);
      out.push(task(kind, m[1], file, lineAt(text, at), owners,
        owners.length ? `seat in ${name}` : `${name} names no agent`));
    }
  };
  each('search-order.ts', 'SEARCH_STEPS', 'search-step',
    /\{\s*id:\s*"([\w-]+)"[^}]*\}/g);
  each('logo-order.ts', 'CLIENT_STEPS', 'logo-step', /"([\w-]+)"/g);
  each('logo-order.ts', 'PAID_STEPS', 'logo-step', /"([\w-]+)"/g);
  each('schedule-order.ts', 'STEPS', 'schedule-step', /\["([\w-]+)"/g);
  each('ads-order.ts', 'STEPS', 'ads-step', /\["([\w-]+)"/g);
  return out;
}

export function clockJobs(src) {
  const file = `${WS}/jobs-table.ts`;
  const text = bare(src.read(file));
  const b = constBlock(text, 'JOBS');
  return [...b.all.matchAll(/\{\s*id:\s*"([\w-]+)"/g)].map((m) => {
    const at = b.at + m.index;
    const owners = declared(blockAt(text, at), text);
    return task('clock-job', m[1], file, lineAt(text, at), owners,
      owners.length ? 'declared on the JOBS row' : 'JOBS row names no agent');
  });
}

/** Runner steps (`{ id, everyMs }`) and order machines (`{ id, owns }`). */
export function runnerSteps(src) {
  return src.files(HP, '.ts').flatMap((file) => {
    const text = bare(src.read(file));
    return [...text.matchAll(/\{\s*id:\s*"([\w-]+)",\s*(everyMs|owns)/g)]
      .map((m) => {
        const owners = declared(blockAt(text, m.index), text);
        return task(m[2] === 'owns' ? 'order-machine' : 'runner-step', m[1],
          file, lineAt(text, m.index), owners, owners.length
            ? 'declared on the step' : 'the step names no agent');
      });
  });
}

export function queueKinds(src) {
  const file = `${HP}/config.ts`;
  const text = bare(src.read(file));
  return [...text.matchAll(/\{\s*kind:\s*"([\w-]+)",\s*priority/g)]
    .map((m) => {
      const owners = declared(blockAt(text, m.index), text);
      const per = m[1] === 'agent-run'
        ? 'the agent of the queued task (handlers.ts agentHandler)' : null;
      return task('queue-kind', m[1], file, lineAt(text, m.index), owners,
        owners.length ? 'declared on the row' : per ? 'per unit'
          : 'the kind names no agent', per ? { per } : {});
    });
}

const spoken = (s) => ` ${s.toLowerCase().replace(/[^a-z]+/g, ' ')} `;

/** Who a talk's answerer text names. A role word ("the maker") is set
 * when the talk opens: talks.mjs refuses an id that is off the roster. */
export function namedIn(text, agents) {
  const all = spoken(text);
  return agents.filter((a) => [a.id, a.title].some((n) =>
    all.includes(spoken(n)))).map((a) => a.id);
}

export function talkKinds(src, runtime) {
  const file = 'org/talk-channels.json';
  const text = src.read(file);
  const agents = src.json('org/org.json').agents;
  return src.json(file).channels.map((c) => {
    const answerer = c.answerer ?? '';
    const named = namedIn(answerer, agents);
    const bareId = /^[a-z]+(-[a-z]+)+$/.test(answerer);
    const either = named.length > 1 && /\bor\b/.test(answerer);
    const byRole = !named.length && /^(the|each|its|any) /.test(answerer);
    const line = lineOf(text, `"id": "${c.id}"`);
    if (!either && !byRole) {
      return task('talk', c.id, file, line, named.length ? named
        : bareId ? [answerer] : [], 'answerer of the channel');
    }
    const who = either ? { values: named, open: [], lost: [] }
      : talkersOf(src, c.id, runtime.talkers);
    const sound = who.values.length && !who.lost.length;
    return task('talk', c.id, file, line, [], !sound
      ? `cannot be read: ${who.lost.join('; ') || answerer}` : who.open.length
        ? `any agent: the code only bounds ${who.open.join(', ')} by the roster`
        : 'every value the code can pass', sound
      ? { per: answerer, choices: who.values } : {});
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

/** A tool is held by the roles its rule names, or by every agent where
 * it names none (tool-rules.ts, which the runner shows tools by). */
export function tools(src, runtime) {
  const file = 'packages/contract/src/marketing-tools.ts';
  const text = bare(src.read(file));
  const b = constBlock(text, 'MARKETING_TOOLS');
  const roster = src.json('org/org.json').agents.map((a) => a.id);
  return [...b.all.matchAll(/\n {2}(\w+): \{/g)].map((m) => {
    const rule = runtime.rules[m[1]];
    const holders = !rule ? [] : [...new Set([...(rule.roles ?? roster),
      ...(rule.also ?? []).flatMap((x) => x.roles),
      ...(rule.roles?.length && runtime.chat.includes(m[1])
        ? ['client-onboarding'] : [])])].sort();
    return task('tool', m[1], file, lineAt(text, b.at + m.index + 1), [],
      rule ? 'holders by tool-rules.ts' : 'no rule shows it to anyone',
      { holders });
  });
}
