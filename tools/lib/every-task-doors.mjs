// The doors a person or a provider comes in by: every server action and
// route of the web app, the owner's desk with them, and billing. A door
// declares its agent as `export const TOLD = '<id>'` in its own file.
import { bare, lineAt } from './every-task-text.mjs';

const task = (kind, name, file, line, owners, how) =>
  ({ kind, name, file, line, owners, how });
const APP = 'apps/web/src/';
const BILLING = 'packages/marketing/src/marketing/services';

const told = (text) => [...text.matchAll(
  /\bexport const TOLD\s*=\s*["']([\w-]+)["']/g)].map((m) => m[1]);

function doorsIn(src, file, kind, re) {
  const text = bare(src.read(file));
  const owners = told(text);
  // the web's folder, or a billing file's own name
  const at = file.startsWith(APP)
    ? file.replace(APP, '').replace(/^app\/|\/route\.tsx?$/g, '')
    : file.slice(file.lastIndexOf('/') + 1);
  return [...text.matchAll(re)].map((m) => task(kind, `${at}#${m[1]}`, file,
    lineAt(text, m.index), owners, owners.length
      ? 'TOLD of the door file' : 'the door names no agent'));
}

const ROUTE = new RegExp('^export (?:async )?(?:function|const) '
  + '(GET|POST|PUT|PATCH|DELETE)\\b', 'gm');

export function webDoors(src) {
  return src.walk('apps/web/src').flatMap((file) => {
    if (/\/route\.tsx?$/.test(file)) {
      return doorsIn(src, file, 'web-route', ROUTE);
    }
    if (!/\.tsx?$/.test(file)
      || !/^["']use server["']/m.test(src.read(file))) return [];
    return doorsIn(src, file, 'web-action',
      /^export async function (\w+)/gm);
  });
}

/** Invoice, charge, claim, renewal, payment event and the owner's typed
 * answer (refund, price, exception). */
export function billing(src) {
  return src.walk(BILLING)
    .filter((f) => /\/(billing[\w-]*|support-decide)\.ts$/.test(f))
    .flatMap((file) => doorsIn(src, file, 'billing',
      /^export (?:async )?function (marketing\w+)/gm));
}
