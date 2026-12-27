// Tasks that are calls in the code: seats asked, held rows, matters filed
// for a seat, messages to the client, and what is left to a person.
import { bare, blockAt, declared, lineAt } from './every-task-text.mjs';

const task = (kind, name, file, line, owners, how, more = {}) =>
  ({ kind, name, file, line, owners, how, ...more });
const under = (file) => file.replace(/^.*\/src\/|^tools\/(lib\/)?/, '');

const sources = (src) => [
  ...src.files('tools/lib', '.mjs').filter((f) => !f.includes('/every-task')),
  ...['host-prod', 'worker-service', 'marketing', 'arabic-gate']
    .flatMap((p) => deep(src, `packages/${p}/src`))];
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

/** A held row goes `to` one agent, which held-row.mjs sets; `seat` is
 * the one who was asked. */
export function heldRows(src) {
  const rule = 'tools/lib/held-row.mjs';
  // one constant, read by the row and by the alarm that tells of it
  const to = /HELD_TO = '([\w-]+)'/.exec(src.read(
    'tools/lib/held-to.mjs'))?.[1];
  const reads = [rule, 'packages/marketing/src/marketing/services/'
    + 'talks-held.ts'].every((f) => bare(src.read(f)).includes('HELD_TO,'));
  return sources(src).filter((f) => f !== rule).flatMap((file) => {
    const text = bare(src.read(file));
    return [...text.matchAll(/(?<![\w.])heldRow\(\{/g)].map((m) => task(
      'held-row', `${under(file)}:${lineAt(text, m.index)}`, file,
      lineAt(text, m.index), to && reads ? [to] : [],
      'told by the held alarm (order-held.ts, job-rows-step.ts)',
      { asked: askedOf(blockAt(text, m.index + 'heldRow('.length), text),
        road: roadOf(text.slice(Math.max(0, m.index - 80), m.index)) }));
  });
}

/** Open matters filed with a `seat`, outside heldRow. */
export function matters(src) {
  return sources(src).filter((f) => f.startsWith('packages/'))
    .flatMap((file) => {
      const text = bare(src.read(file));
      // a `seat:` with a `status` soon after is a filed matter
      const re = new RegExp('(?<![\\w.])seat:\\s*(["\'][\\w-]+["\']|'
        + '[A-Z_]+\\b)(?=[\\s\\S]{0,160}?status)', 'g');
      return [...text.matchAll(re)].flatMap((m) => {
        const set = /^["']/.test(m[1]) ? m[1].slice(1, -1) : new RegExp(
          `\\b${m[1]}\\s*=\\s*["']([\\w-]+)["']`).exec(text)?.[1];
        const line = lineAt(text, m.index);
        return set ? [task('seat-matter', `${under(file)}:${line}`, file,
          line, [set], 'seat of the filed matter')] : [];
      });
    });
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
    if (!listed.includes(file)) return [];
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
