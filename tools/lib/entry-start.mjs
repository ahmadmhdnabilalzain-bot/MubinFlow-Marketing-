// Starts a tool as a hand does, with plain node, and stops before its own
// first line: every static import is found and loaded, the body never
// runs. Preloaded by --import; the same file is its own load hook.
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import { isMainThread } from 'node:worker_threads';

const STOP = '\nimport "data:text/javascript,process.exit(0)";\n';
let entry;
export const initialize = (url) => { entry = url; };
export async function load(url, context, next) {
  const got = await next(url, context);
  return url === entry
    ? { ...got, source: `${got.source}${STOP}`, shortCircuit: true } : got;
}

if (isMainThread && process.argv[1]) {
  register(import.meta.url, { data: pathToFileURL(process.argv[1]).href });
}
