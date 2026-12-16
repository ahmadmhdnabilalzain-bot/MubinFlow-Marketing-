#!/usr/bin/env node
// Connect a client's domain with one link (LEDGER 4mb). Read-only: no
// DNS change is made anywhere, and nothing is sent to a provider.
//   node tools/domain-connect.mjs discover <domain>
//   node tools/domain-connect.mjs link <domain> --ip x --cname y
//        [--redirect url] [--host sub] [--minutes n] [--invite addr]
//   node tools/domain-connect.mjs check <domain> --a ip | --cname name
//        [--path /]
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
// Node's fetch only follows the host's proxy when asked at start-up.
if (proxy && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ['--no-warnings',
    ...process.argv.slice(1)], {
    stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' },
  });
  process.exit(r.status ?? 1);
}
const { register } = await import('tsx/esm/api');
register();
const { main } = await import(pathToFileURL(path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../packages/domain-connect/src/cli.ts')).href);
process.exit(await main(process.argv.slice(2)));
