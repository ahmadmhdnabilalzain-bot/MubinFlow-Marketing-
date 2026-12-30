// Finds each catch in a source text: what the guarded code calls, and
// whether the handler asks what kind of error it was before it goes on
// with a value of its own.
import { parse } from '@babel/parser';

// a question about what was thrown, never a field that shares a name
const ASKS = new RegExp(['isSilence', 'noTry\\b', 'unlessSilent',
  'unanswered\\b', '\\brefused\\(', 'accountFault', 'noAnswer\\b',
  'heldDraft\\(', 'notMade\\('].join('|'));
const PLAIN = new RegExp(['^(String|Date|JSON|Number|Boolean|Math|Array',
  '|Object|console)\\b|\\.(toISOString|now|parse|stringify|slice|map',
  '|filter|join|push|test|replace|trim|includes|split|find|some)$'].join(''));

const kids = (n) => Object.values(n).flat()
  .filter((v) => v && typeof v.type === 'string');

/** The handler hands on whatever it was given: nothing becomes a value. */
const rethrows = (body) => body.type === 'BlockStatement'
  && body.body.at(-1)?.type === 'ThrowStatement'
  && !body.body.some((s) => s.type === 'ReturnStatement');

export function catchSites(text) {
  const out = [];
  const src = (n) => text.slice(n.start, n.end);
  const calls = (n, set = new Set()) => {
    if (n.type === 'CallExpression' || n.type === 'OptionalCallExpression') {
      const name = src(n.callee).replace(/\s+/g, '').replace(/[!?]/g, '');
      if (!PLAIN.test(name)) set.add(name);
    }
    for (const k of kids(n)) calls(k, set);
    return set;
  };
  const add = (at, tried, handler) => {
    if (ASKS.test(src(handler))) return;
    const body = handler.type === 'BlockStatement' ? handler
      : handler.body ?? handler;
    if (rethrows(body)) return;
    const names = [...calls(tried)];
    if (names.length) {
      out.push({ line: at.loc.start.line, calls: names,
        handler: src(body).replace(/\s+/g, ' ') });
    }
  };
  const visit = (n) => {
    if (n.type === 'TryStatement' && n.handler) {
      add(n.handler, n.block, n.handler.body);
    }
    const c = n.callee;
    if (/CallExpression$/.test(n.type) && c?.property?.name === 'catch'
      && n.arguments.length === 1) {
      add(c.property, c.object, n.arguments[0]);
    }
    for (const k of kids(n)) visit(k);
  };
  visit(parse(text, { sourceType: 'module', plugins: ['typescript'] }));
  return out;
}

// a seat call is known by the name of what is called, so a new way to
// reach a seat is named here
const SEAT = new RegExp(['(^|\\.)(ask\\w*|seat\\w*|draft\\w*|judge\\w*',
  '|decide\\w*|label|remake|rewrite|compose\\w*|describe\\w*|model|bid',
  '|capSeat|answer\\w*|make[A-Z]\\w*|word\\w*|classify|review\\w*',
  '|score\\w*|consult\\w*|run(Agent|Seat|Turn|Task)\\w*|runner\\.run',
  '|preview\\.\\w+|ports\\.read|call)$'].join(''));

/** The catches round a seat call that ask nothing of what was thrown,
 * each as `file {callees}`. */
export const seatCatches = (file, text) => catchSites(text)
  .map((s) => s.calls.filter((c) => SEAT.test(c)))
  .filter((names) => names.length)
  .map((names) => `${file} {${names.join(' ')}}`);
