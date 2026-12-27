// The doors a person or a provider comes in by: every server action and
// route of the web app, the owner's desk with them, and billing. A web
// door's agent is what apps/web/src/server/door-seats.ts gives its route,
// which the web's error hook reads; billing's is the agent of the clock
// step and the unit that call into it.
import { bare, lineAt } from './every-task-text.mjs';

const task = (kind, name, file, line, owners, how) =>
  ({ kind, name, file, line, owners, how });
const APP = 'apps/web/src/';
const BILLING = 'packages/marketing/src/marketing/services';

/** The route of a door file, as Next names it. */
const routeOf = (file) => `/${file.replace(`${APP}app/`, '')
  .replace(/\/?[\w-]+\.tsx?$/, '')}`;

function doorsIn(file, text, kind, re, owners, how) {
  // the web's folder, or a billing file's own name
  const at = file.startsWith(APP)
    ? file.replace(APP, '').replace(/^app\/|\/route\.tsx?$/g, '')
    : file.slice(file.lastIndexOf('/') + 1);
  return [...text.matchAll(re)].map((m) => task(kind, `${at}#${m[1]}`, file,
    lineAt(text, m.index), owners, owners.length ? how
      : 'no agent is derived or declared'));
}

const ROUTE = new RegExp('^export (?:async )?(?:function|const) '
  + '(GET|POST|PUT|PATCH|DELETE)\\b', 'gm');
const ACTION = /^export async function (\w+)/gm;

export function webDoors(src, runtime) {
  return src.walk('apps/web/src').flatMap((file) => {
    const route = /\/route\.tsx?$/.test(file);
    if (!route && (!/\.tsx?$/.test(file)
      || !/^["']use server["']/m.test(src.read(file)))) return [];
    const seat = runtime.doorSeat(routeOf(file));
    return doorsIn(file, bare(src.read(file)), route ? 'web-route'
      : 'web-action', route ? ROUTE : ACTION, seat ? [seat] : [],
    `door-seats.ts ${routeOf(file)}`);
  });
}

/** A client who asks to stop, in a chat: the row is for the seat that
 * file names. */
export function stopRequest(src) {
  const file = `${APP}server/stop-request.ts`;
  const text = bare(src.read(file));
  const who = /const TOLD = "([\w-]+)"/.exec(text)?.[1];
  return [task('client-action', 'asks-to-stop', file,
    lineAt(text, text.indexOf('export async function passStop')),
    who ? [who] : [], 'seat of the row it files')];
}

/** Who calls into billing: the renewal step and the payment unit. */
function billingCallers(src) {
  const host = 'packages/host-prod/src';
  const step = bare(src.read(`${host}/runner-renewal.ts`));
  const kinds = bare(src.read(`${host}/config.ts`));
  const found = [
    step.includes('billing.renewal(')
      && /agent:\s*"([\w-]+)"/.exec(step)?.[1],
    bare(src.read(`${host}/handlers.ts`)).includes('"payment-callback"')
      && /"payment-callback",[^}]*?agent:\s*"([\w-]+)"/.exec(kinds)?.[1]];
  return [...new Set(found.filter(Boolean))];
}

/** Invoice, charge, claim, renewal, payment event; and the owner's typed
 * answer (refund, price, exception), which the owner's desk calls. */
export function billing(src, runtime) {
  return src.walk(BILLING)
    .filter((f) => /\/(billing[\w-]*|support-decide)\.ts$/.test(f))
    .flatMap((file) => {
      const desk = file.endsWith('support-decide.ts');
      const seat = desk && runtime.doorSeat('/decide/support');
      return doorsIn(file, bare(src.read(file)), 'billing',
        /^export (?:async )?function (marketing\w+)/gm,
        desk ? [seat].filter(Boolean) : billingCallers(src),
        desk ? 'the desk door that calls it'
          : 'the agent of the renewal step and the payment unit');
    });
}
