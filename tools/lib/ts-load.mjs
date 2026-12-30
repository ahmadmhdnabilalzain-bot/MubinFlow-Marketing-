// Lets plain `node` load the workspace's TypeScript sources: the sources
// import each other without an extension (the bundler way), which node
// will not resolve. Import this file first, before the first import of
// a packages/*/src file. Needs node 22.15 or later (registerHooks).
import { readFileSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// the packages look for the repository from the working folder; a tool
// may be run from any folder, so it names its own repository
// (not a folder URL: `next build` cannot resolve one, web-imports.test)
process.env.MARKETING_REPO_ROOT ||=
  path.resolve(fileURLToPath(import.meta.url), '../../..');

const RELATIVE = /^\.{1,2}\//;
const TRIES = ['.ts', '.tsx', '/index.ts', '/index.tsx'];

registerHooks({
  // parameter properties and enums need the transform mode, not the strip
  load(url, context, next) {
    // a json file a package imports without the attribute
    if (url.endsWith('.json') && url.startsWith('file:')) {
      return { format: 'json', shortCircuit: true,
        source: readFileSync(fileURLToPath(url), 'utf8') };
    }
    const r = next(url, context);
    if (r.format !== 'module-typescript' || !url.includes('/packages/')) {
      return r;
    }
    const src = Buffer.from(r.source).toString('utf8');
    return { ...r, format: 'module',
      source: stripTypeScriptTypes(src, { mode: 'transform' }) };
  },
  resolve(specifier, context, next) {
    try { return next(specifier, context); } catch (err) {
      if (!['ERR_MODULE_NOT_FOUND', 'ERR_UNSUPPORTED_DIR_IMPORT']
        .includes(err?.code) || !RELATIVE.test(specifier)
        || !String(context.parentURL ?? '').includes('/packages/')) throw err;
      for (const ext of TRIES) {
        try { return next(specifier + ext, context); } catch { /* next */ }
      }
      throw err;
    }
  },
});
