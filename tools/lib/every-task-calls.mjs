// Tasks that are calls in the code: seats asked, held rows, matters filed
// for a seat, messages to the client, and what is left to a person.
import { bare, blockAt, declared, lineAt } from './every-task-text.mjs';

const task = (kind, name, file, line, owners, how, more = {}) =>
  ({ kind, name, file, line, owners, how, ...more });
const under = (file) => file.replace(/^.*\/src\/|^tools\/(lib\/)?/, '');

const sources = (src) => [
  ...src.walk('tools/lib').filter((f) => f.endsWith('.mjs')
    && !f.includes('/every-task')),
  ...['host-prod', 'worker-service', 'marketing', 'arabic-gate']
    .flatMap((p) => deep(src, `packages/${p}/src`)),
  ...src.files('apps/web/src/server', '.ts')];
const deep = (src, dir) => [...src.files(dir, '.ts'),
  ...(dir.endsWith('marketing/src')
    ? src.files(`${dir}/marketing/services`, '.ts') : [])];

/** The `seat` a row writes: its id where the code fixes one, else the
 * expression, which the run fills. */
function askedOf(block, text) {
  const expr = /(?<![\w.])seat(?::\s*([^,}\n]+))?/.exec(block.own);
  if (!expr) return 'none written';
  return declared(block, text).find(Boolean)
    ?? (expr[1] ?? 'seat').trim();
}

/** Where the row is filed; openRows (held-rows.mjs) reads both. */
const roadOf = (before) => (/fileHeld(In)?\(/.test(before) ? 'held.json'
  : /records\.push\(|approvals/.test(before) ? 'order.approvals'
    : 'filed by its caller');

/** Rows a step writes itself into `raiseHeld`: each names its `to`. */
function rawRows(src) {
  return sources(src).flatMap((file) => {
    const text = bare(src.read(file));
    const re = /(?<![\w.])raiseHeld\([^;]*?\[(?=\{)/g;
    return [...text.matchAll(re)].map((m) => {
      const at = m.index + m[0].length;
      const to = /\bto:\s*["']([\w-]+)["']/.exec(blockAt(text, at).all)?.[1];
      return task('held-row', `${under(file)}:${lineAt(text, m.index)}`,
        file, lineAt(text, m.index), to ? [to] : [],
        'the row\'s own `to`');
    });
  });
}

/** A held row goes `to` one agent, which held-row.mjs sets; `seat` is
 * the one who was asked. */
export function heldRows(src) {
  const rule = 'tools/lib/held-row.mjs';
  // one constant, read by the row and by the alarm that tells of it
  const to = /HELD_TO = '([\w-]+)'/.exec(src.read(
    'tools/lib/held-to.mjs'))?.[1];
  const reads = bare(src.read(rule)).includes('to: HELD_TO,')
    && bare(src.read('packages/worker-service/src/order-held.ts'))
      .includes('row.to,');
  // held-file.mjs builds every row it is handed with heldRow
  const made = sources(src).filter((f) => f !== rule
    && !f.endsWith('/held-file.mjs'));
  return [...rawRows(src), ...made.flatMap((file) => {
    const text = bare(src.read(file));
    return [...text.matchAll(HELD)].map((m) => {
      const open = m.index + m[0].length - 1;
      return task('held-row', `${under(file)}:${lineAt(text, m.index)}`,
        file, lineAt(text, m.index), to && reads ? [to] : [],
        'told by the held alarm (order-held.ts, job-rows-step.ts)',
        { asked: askedOf(blockAt(text, open), text), road: m[1] ? 'held.json'
          : roadOf(text.slice(Math.max(0, m.index - 80), m.index)) });
    });
  })];
}

/** A row built, or one filed that is not built at the call. */
const HELD = new RegExp('(?<![\\w.])(?:heldRow\\((?=\\{)|(fileHeld(?:In)?)'
  + '\\((?![^;{]*?heldRow\\()(?!file, row\\b\\)\\s*\\{))', 'g');

/** A call whose seat is a variable: the run fills it. */
function passedSeats(file, text) {
  return [...text.matchAll(
    /(?<![\w.])ask\(\{\s*role:\s*([a-z][\w.]*)/gi)].map((m) => task(
    'seat-call', `${under(file)}:${lineAt(text, m.index)}`, file,
    lineAt(text, m.index), [], 'the code passes the seat',
    { per: `the seat passed as ${m[1]}` }));
}

/** Every file that calls a model (org/action-sites.json, whose own test
 * keeps it whole), and every `ask({ role })` of the packages. */
export function seatCalls(src) {
  const listed = Object.keys(src.json('org/action-sites.json').sites);
  const files = [...new Set([...listed,
    ...sources(src).filter((f) => f.startsWith('packages/'))])];
  return files.flatMap((file) => {
    const text = bare(src.read(file));
    const at = (m, how) => task('seat-call',
      `${under(file)}:${lineAt(text, m.index)}`, file,
      lineAt(text, m.index), [m[1]], how);
    const asked = [...text.matchAll(
      /(?<![\w.])(?:role|seat):\s*["']([a-z]+(?:-[a-z]+)+)["']/g)]
      .filter((m) => m[1] !== 'client-owner' && (listed.includes(file)
        || /ask\(\{\s*$/.test(text.slice(m.index - 12, m.index))));
    if (asked.length) return asked.map((m) => at(m, 'role at the call'));
    if (!listed.includes(file)) return passedSeats(file, text);
    const named = [...text.matchAll(
      /\bconst \w*(?:ROLE|SEAT|AGENT|MAKER)\s*=\s*["']([a-z-]+)["']/g)];
    if (named.length) {
      return named.map((m) => at(m, 'role constant of the file'));
    }
    // a generation with no role of its own takes its kind's maker
    const made = /generateWith\(\{[^}]*?kind: ["'](\w+)["']/.exec(text);
    if (made) {
      const who = src.json('org/gen-loop.json').talk.makers[made[1]];
      return [task('seat-call', under(file), file, lineAt(text, made.index),
        who ? [who] : [], 'maker of the kind in org/gen-loop.json')];
    }
    const passed = /\b(role|seat)\b/.exec(text);
    return [task('seat-call', under(file), file,
      passed ? lineAt(text, passed.index) : 1, [],
      passed ? 'the caller passes the seat' : 'the file names no seat',
      passed ? { per: 'the seat the caller passes' } : {})];
  });
}

/** Messages to the client: all are read under the one seat that
 * client-messages.ts names. */
export function clientMessages(src) {
  const door = 'packages/worker-service/src/client-messages.ts';
  const seat = /\brole:\s*"([\w-]+)",\s*\n\s*\/\/ a key/
    .exec(src.read(door))?.[1];
  return sources(src).filter((f) => f !== door).flatMap((file) => {
    const text = bare(src.read(file));
    return [...text.matchAll(/(?<!function )\bqueueClientMessage\(/g)]
      .map((m) => task('client-message',
        `${under(file)}:${lineAt(text, m.index)}`, file,
        lineAt(text, m.index), seat ? [seat] : [],
        'every mail\'s seat: client-messages.ts'));
  });
}

/** Where the code hands a matter to a person: the agent of the run that
 * hands it over is the one responsible for it. */
export function leftToAPerson(src) {
  const re = /\? "person"|to: "person"|includes\("person"\)/g;
  return src.files('packages/marketing/src/marketing/services', '.ts')
    .flatMap((file) => {
      const text = bare(src.read(file));
      const run = /\/toolhost[\w-]*\.ts$/.test(file);
      return [...text.matchAll(re)].map((m) => {
        const line = lineAt(text, m.index);
        return task('person-step', `${under(file)}:${line}`, file, line, [],
          run ? 'per call' : 'no agent is named', run
            ? { per: 'the agent of the calling run' } : {});
      });
    });
}
