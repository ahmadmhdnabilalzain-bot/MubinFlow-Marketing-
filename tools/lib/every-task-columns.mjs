// The rest of each row: a name that stands when lines move, where the
// task starts, who does the work (agent, code or client), who checks it
// and where it ends. Read from the org's data; where the code names no
// check, the column says so.
import { gateOf } from './every-task-gates.mjs';
import { bare } from './every-task-text.mjs';

const NONE = 'none in the code';
// a parameter list may hold one level of objects or calls
const PARAMS = '\\((?:[^;{}()]|\\{[^{}]*\\}|\\([^()]*\\))*\\)';
const FN = new RegExp('(?:function\\s+(\\w+)|(?:const|let)\\s+(\\w+)\\s*=\\s*'
  + `(?:async\\s*)?(?:${PARAMS}|\\w+)\\s*(?::[^=;{}]+)?=>)`, 'g');
const short = (file) => file.replace(/^packages\/|^apps\//, '')
  .replace('/src/', '/');

/** The function a line stands in. */
function inside(text, line) {
  const upto = text.split('\n').slice(0, line).join('\n');
  const all = [...upto.matchAll(FN)];
  const last = all.at(-1);
  return last ? last[1] ?? last[2] : 'top';
}

/** Names by place (`file:line`) become file and function; a name that a
 * kind holds twice is numbered. */
function renamed(src, tasks) {
  const seen = new Map();
  return tasks.map((t) => {
    const placed = /[@:]\S*\d+$|\.(mjs|tsx?)$/.test(t.name);
    const base = placed
      ? `${short(t.file)} ${inside(bare(src.read(t.file)), t.line)}` : t.name;
    const key = `${t.kind} ${base}`;
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return { ...t, name: n > 1 ? `${base} #${n}` : base };
  });
}

const CODE = ['clock-job', 'order-machine', 'queue-kind', 'queued-unit',
  'runner-step', 'web-action', 'web-route', 'billing', 'held-row', 'team-row',
  'alarm', 'client-message', 'client-action', 'website-held-step'];

const ENDS = {
  'clock-job': 'job-state: done for its slot',
  'runner-step': 'step-runs: the tick is recorded',
  'order-machine': 'the order\'s last step',
  'queue-kind': 'queue: the unit done or stopped',
  'queued-unit': 'queue: the unit done or stopped',
  'held-row': 'the row is released; the order waits till then',
  'team-row': 'senior-queue: the row closed, cleared or released',
  alarm: 'the alarm closed: answered, or the matter over',
  'agent-task': 'the task done or blocked',
  'client-message': 'the client\'s messages and mail',
  'seat-call': 'the answer returns to the code that asked',
  'person-step': 'a person\'s answer',
  'support-topic': 'the support answer to the client',
  'web-action': 'the response to whoever acted',
  'web-route': 'the response to whoever asked',
  billing: 'the billing record',
  'client-action': 'the team row it files',
  tool: 'its result returns to the calling run',
  'tool-step': 'the tool\'s own run',
};

const UNANSWERED = 'operations-manager, if not answered in time (alarm-up)';

/** Checker and end of one task, from the documents and talk channels. */
function closing(t, docs, talks) {
  const doc = docs.get(t.kind === 'document-review'
    ? t.name.split(' by ')[0] : t.name);
  if (t.kind.startsWith('document-') && doc) {
    const read = `read by ${(doc.consumers ?? []).join(', ')}`;
    const signs = [doc.signOff, ...doc.reviewers ?? []].filter(Boolean);
    if (t.kind === 'document-make') {
      return [signs.join(', ') || doc.settledBy || NONE, `filed; ${read}`];
    }
    if (t.kind === 'document-review') {
      return [doc.signOff ?? NONE, 'the review filed on the version'];
    }
    if (t.kind === 'document-approve') {
      return [NONE, 'approved, or returned to its maker'];
    }
    return [doc.approval?.by ?? NONE, `signed, or back to ${doc.producer}`];
  }
  const talk = /^talk(-ruling)?$/.test(t.kind) && talks.get(t.name);
  if (talk) return [`confirmed by ${talk.confirm}`, 'the talk confirmed'];
  if (t.kind.endsWith('-step') && doc) {
    return [[doc.signOff, ...doc.reviewers ?? []].filter(Boolean).join(', ')
      || NONE, 'the order\'s next step'];
  }
  const step = /-step$/.test(t.kind) ? 'the order\'s next step' : null;
  const check = ['alarm', 'held-row'].includes(t.kind) ? UNANSWERED : NONE;
  return [check, ENDS[t.kind] ?? step ?? NONE];
}

export function columns(src, tasks) {
  const byId = (rel, key) => new Map(src.json(rel)[key].map((x) => [x.id, x]));
  const docs = byId('org/artifacts.json', 'artifacts');
  const talks = byId('org/talk-channels.json', 'channels');
  return renamed(src, tasks).map((t) => {
    const [found, ends] = closing(t, docs, talks);
    const checker = found === NONE ? gateOf(src, t) ?? NONE : found;
    const by = t.kind === 'website-client-step' ? 'client'
      : CODE.includes(t.kind) ? 'code' : 'agent';
    return { ...t, starts: `${t.file}:${t.line}`, by, checker, ends };
  });
}

const several = (t) => [...new Set([...t.choices ?? [], ...t.holders ?? []])];

/** The agent column: one id, or how the one agent is fixed at run time. */
export const agentOf = (t) => (t.owners.length === 1 ? t.owners[0]
  : t.owners.length ? t.owners.join(' + ')
    : several(t).length === 1 ? several(t)[0]
      : several(t).length ? `one per run of ${several(t).join(', ')}`
        : t.per ? `per run: ${t.per}` : 'NONE');
