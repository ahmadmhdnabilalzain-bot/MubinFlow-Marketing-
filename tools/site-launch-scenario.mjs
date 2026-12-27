// The launch, run whole through the order's own port against a stand-in
// Cloudflare: a made-up order's approved build goes to staging, live, a
// second version and back. Nothing real is called or mailed.
// usage: node --import tsx tools/site-launch-scenario.mjs [out.txt]
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildRecordOf, folderSha } from './lib/build-folder.mjs';
import { launchPrint } from './lib/launch-print.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { askRollback, planStep } from './lib/site-launch-step.mjs';
import { fakeCloudflare } from
  '../packages/site-deploy/tests/fake-cloudflare.ts';
import { build, ORIGIN, STAGING_ENV, tools } from
  '../packages/site-deploy/tests/launch-site.ts';
import { CLIENT, KEY, opts } from '../packages/site-deploy/tests/kit.ts';

const env = { ...STAGING_ENV, SITE_FORM_INBOX: 'inbox@demo.example',
  MARKETING_SITE_MAIL_SENDING: 'on' };
Object.assign(process.env, env);
const lines = [];
/** One line of the record, wrapped to the repository's 80 columns. */
const say = (s) => {
  let rest = s;
  while (rest.length > 80) {
    const cut = rest.lastIndexOf(' ', 79);
    if (cut <= 8) break;
    lines.push(rest.slice(0, cut));
    rest = `        ${rest.slice(cut + 1)}`;
  }
  lines.push(rest);
};
const cf = fakeCloudflare();
const told = [];
let clock = Date.now();
const deps = { env, options: opts(cf.http), tools: { ...tools(),
  now: () => clock }, tell: async (_c, _j, m) => told.push(m) };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'launch-run-'));
const file = path.join(dir, 'order.json');
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (o) => fs.writeFileSync(file, JSON.stringify(o, null, 2));

/** The flow's build step, stood in: a folder, its form file, a record. */
function built(n, words, product) {
  const site = build(words, product);
  const out = path.join(dir, `build-${n}`);
  for (const f of site.files) {
    fs.mkdirSync(path.dirname(path.join(out, f.path)), { recursive: true });
    fs.writeFileSync(path.join(out, f.path), f.bytes);
  }
  fs.writeFileSync(`${out}.server.json`, site.config);
  const o = read();
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: `build-${n}`, finished: new Date().toISOString() });
  // a build that may go out has passed its page review
  (o.pageReviews ??= []).push({ record: buildRecordOf(o).stamp,
    outcome: 'pass' });
  write(o);
}

let approval = null;
const picks = { now: () => new Date().toISOString(), read: async () => null,
  acts: async () => ({ approval, hosting: { host: 'cloudflare',
    registrar: 'Demo Names', dnsHolder: 'registrar',
    domain: 'demo.example' } }) };
const port = websiteOrderPort(CLIENT, { o1: file }, {}, false,
  { 'site-launch': deps }, picks);
/** What the job page shows now: the click files exactly this. */
const shown = () => launchPrint(read(), file);
const approve = (version, seen = shown()) => { approval = { version,
  approvedBy: { name: 'Demo owner' }, at: new Date().toISOString(),
  ...seen }; };
const english = async () => {
  try {
    const r = await cf.http({ method: 'GET', url: `${ORIGIN}/en/`,
      headers: {} });
    return `${r.status} ${/<body>([^<]*)/.exec(new TextDecoder()
      .decode(r.body))?.[1] ?? ''}`;
  } catch { return 'no site'; }
};
const product = () => /"product":\["(\w+)"/.exec(
  cf.scripts.get('mf-mf-demo-1-form').code)?.[1];
/** One tick of the order: where it stands, and that step run. */
async function tick(label) {
  const at = (await port.state(CLIENT, 'o1')).step;
  if (!at.startsWith('site-')) {
    say(`${label}: order stands at ${at}`);
    return at;
  }
  const r = await port.run(CLIENT, 'o1', at);
  say(`${label}: ${at} -> ${r.ok ? r.note : r.message}`);
  for (const s of r.clientSteps ?? []) say(`    client: ${s}`);
  say(`    live address: ${await english()}`);
  return at;
}

// our own site's order: the only one that goes live
write({ orderId: 'mubinflow-ae-site', ownSite: true,
  jobNumber: 'MF-DEMO-1', client: CLIENT,
  signed: ['website-build'], records: [],
  hostAccess: { ref: 'secret:site-host:abcd1234', accountId: 'theirs' } });
built(1, 'First words');
say('dry run:');
for (const l of await planStep({ file, jobNumber: 'MF-DEMO-1', env: {} })) {
  say(`    ${l}`);
}
await tick('1 build made');
await tick('2 repeat before approval');
approve(1);
await tick('3 approved, DNS not yet set');
/** The form's settings as built, changed by hand, then put back. */
const server = path.join(dir, 'build-1.server.json');
const asBuilt = fs.readFileSync(server, 'utf8');
fs.writeFileSync(server, asBuilt.replace('cakes', 'bread'));
say('form settings of build 1 changed after the approval:');
await tick('3a');
fs.writeFileSync(server, asBuilt);
const kept = read().approved;
write({ ...read(), approved: { ...kept, fingerprint: undefined,
  sha256: folderSha(path.join(dir, 'build-1')) } });
say('settings put back; the approval is one of the folder alone:');
await tick('3b');
write({ ...read(), approved: kept });
process.env.SITE_FORM_INBOX = env.SITE_FORM_INBOX = 'other@demo.example';
say('the host inbox changed after the approval:');
await tick('3c');
process.env.SITE_FORM_INBOX = env.SITE_FORM_INBOX = 'inbox@demo.example';
say('the recorded approval and inbox are back:');
cf.dns.add('www.demo.example');
await tick('4 DNS set, hourly job not yet run');
await cf.tick();
clock += 1000;
await tick('5 hourly job has run');
const writes = () => cf.calls.filter((c) => !c.startsWith('GET')).length;
let before = writes();
await tick('6 repeat of a live build');
say(`    writes made by the repeat: ${writes() - before}`);
built(2, 'Second words', 'bread');
await tick('7 second build');
approve(2);
cf.fail.on = (r) => r.url === `${ORIGIN}/ar/contact/`;
await tick('8 second version, one page fails after the switch');
cf.fail.on = undefined;
await tick('9 second version again');
say(`    form product on the live Worker: ${product()}`);
askRollback(file);
await tick('10 roll back asked');
before = writes();
await tick('11 the tick after');
say(`    writes made: ${writes() - before}`);
say(`form product on the live Worker after the roll back: ${product()}`);
say(`mail sent by the launch checks: ${cf.mailed.length}`);
say(`team notices: ${told.length}`);
for (const t of told) say(`    ${t}`);
const seen = fs.readFileSync(file, 'utf8');
say(`an inbox address on the order file or in this record: ${
  /inbox@|other@/.test(seen + lines.join(' '))}`);
say(`a token on the order file: ${seen.includes(KEY)
  || seen.includes(STAGING_ENV.MARKETING_SITE_STAGING_TOKEN)}`);
const head = ['Site launch, scripted run (W-GO-LIVE). Stand-in Cloudflare '
  + 'API and addresses;', 'no account, deploy, mail or paid call. Command:',
'    node --import tsx tools/site-launch-scenario.mjs <this file>', ''];
const text = `${[...head, ...lines].join('\n')}\n`;
if (process.argv[2]) fs.writeFileSync(process.argv[2], text);
console.log(text);
fs.rmSync(dir, { recursive: true, force: true });
