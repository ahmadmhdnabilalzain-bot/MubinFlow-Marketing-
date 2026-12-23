// Deploys a built site's form server, or says what it would do.
// usage: node --import tsx packages/site-deploy/scripts/deploy-form.mjs
//   <out>.server.json --account x --script x --database x --keys x
//   --inbox x --from x [--stage preview|live] [--apply]
// A dry run unless --apply, which reads CLOUDFLARE_API_TOKEN.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { deployForm, planForm } from '../src/form-deploy';
import { fetchHttp, withTimeout } from '../src/http';
import { bundleForm } from './bundle.mjs';

const { values: o, positionals: [file] } = parseArgs({
  allowPositionals: true, options: {
    account: { type: 'string' }, script: { type: 'string' },
    database: { type: 'string' }, keys: { type: 'string' },
    inbox: { type: 'string' }, from: { type: 'string' },
    stage: { type: 'string', default: 'preview' },
    apply: { type: 'boolean', default: false } } });
if (!file) throw new Error('give the <out>.server.json the build wrote');
const config = fs.readFileSync(path.resolve(file), 'utf8');

const input = { config, code: await bundleForm(config), facts: {
  accountId: o.account ?? '', script: o.script ?? '',
  databaseId: o.database ?? '', keysId: o.keys ?? '', inbox: o.inbox ?? '',
  mailFrom: o.from ?? '', stage: o.stage === 'live' ? 'live' : 'preview' } };
const say = (r) => {
  if (!r.ok) {
    console.error(`REFUSED ${r.message}`);
    process.exit(1);
  }
  return r;
};
for (const line of say(planForm(input)).lines) console.log(line);
console.log(`script size ${input.code.length} bytes`);
if (!o.apply) console.log('DRY RUN: nothing was created');
else {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) say({ ok: false, message: 'CLOUDFLARE_API_TOKEN is not set' });
  say(await deployForm(withTimeout(fetchHttp, 30_000), token, input));
  console.log('DEPLOYED');
}
