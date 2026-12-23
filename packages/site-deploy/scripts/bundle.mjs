// The form Worker's module: the site's one server part around the
// configuration its build wrote.
import path from 'node:path';
import { build } from 'esbuild';

export async function bundleForm(config) {
  const made = await build({ bundle: true, write: false, format: 'esm',
    platform: 'node', conditions: ['workerd', 'import'], logLevel: 'error',
    banner: { js: 'import { createRequire } from "node:module";'
      + 'const require = createRequire("/");' },
    stdin: { resolveDir: path.resolve(import.meta.dirname), loader: 'ts',
      contents:
      "import { createSiteWorker } from '../src/adapters/cloudflare-site';\n"
      // parsed and written again: the file can only ever be data here
      + `export default createSiteWorker(${
          JSON.stringify(JSON.parse(config))} as never);` } });
  return made.outputFiles[0].text;
}
