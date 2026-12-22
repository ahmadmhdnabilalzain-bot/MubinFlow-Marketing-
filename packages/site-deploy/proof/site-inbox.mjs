// The inbox door and the limit on the local Cloudflare runtime, with a
// stand-in mail provider: no request leaves this machine and nothing is
// sent. Run: node packages/site-deploy/proof/site-inbox.mjs
import fs from 'node:fs';
import { Response } from 'miniflare';
import { here, serve } from './local.mjs';
import { mailStandIn } from './mail-standin.mjs';

const BASE = 'https://demo.example';
const out = [];
let failed = 0;
const check = (name, ok, seen = '') => {
  failed += ok ? 0 : 1;
  out.push(`${ok ? 'ok  ' : 'FAIL'} ${name} ${seen}`.trim());
};
const bindings = { SITE_FORM_INBOX: 'inbox@demo.example',
  MAIL_SENDING: 'on', MAIL_FROM: 'form@demo.example', MAIL_STANDIN: 'yes' };

let n = 0;
const send = (mf, ip = '203.0.113.7') => mf.dispatchFetch(
  `${BASE}/api/forms/contact`, { method: 'POST', headers: { origin: BASE,
    'cf-connecting-ip': ip,
    'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ formId: 'contact', lang: 'en',
    submissionId: `proof-inbox-${(n += 1)}`, name: 'TEST person',
    email: 'test@demo.example', message: 'TEST enquiry', consent: 'on',
    filledMs: '60000' }).toString() });
const held = async (mf) => (await mf.dispatchFetch(`${BASE}/__held`)).json();

async function world(o) {
  const mail = mailStandIn(Response);
  const mf = serve('live', { ...o, outbound: mail.answer });
  await mf.dispatchFetch(`${BASE}/__schema`);
  return { mf, mail };
}

const off = await world({ limit: 3,
  bindings: { ...bindings, MAIL_SENDING: '' } });
let r = await send(off.mf);
check('sending off: the form refuses', r.status === 503, `${r.status}`);
check('sending off: nothing sent', off.mail.sent.length === 0);
await off.mf.dispose();

const none = await world({ bindings });
r = await send(none.mf);
check('no limiter: the form refuses', r.status === 503, `${r.status}`);
await none.mf.dispose();

const up = await world({ limit: 3, bindings });
r = await send(up.mf);
check('delivered', r.status === 200, `${r.status} ${await r.text()}`
  .slice(0, 90));
check('to the address from the setting',
  up.mail.sent.join() === 'inbox@demo.example', up.mail.sent.join());
check('no held copy once delivered', (await held(up.mf)).length === 0);
const ready = async () => (await up.mf.dispatchFetch(
  `${BASE}/api/forms/contact`)).json();
check('go-live test: not ready before the hourly run',
  !(await ready()).ready);
await (await up.mf.getWorker()).scheduled({});
const state = await ready();
check('go-live test: ready after it', state.ready, JSON.stringify(state));
const codes = [];
for (let i = 0; i < 4; i += 1) codes.push((await send(up.mf)).status);
check('the fourth send from one connection is refused',
  codes.join() === '200,200,429,429', codes.join());
check('another connection is not', (await send(up.mf, '198.51.100.9'))
  .status === 200);
await up.mf.dispose();

const down = await world({ limit: 9, bindings });
down.mail.up = false;
r = await send(down.mf);
const kept = await held(down.mf);
check('the held copy is encrypted',
  !JSON.stringify(kept).includes('TEST') && !JSON.stringify(kept)
    .includes('test@demo.example'));
const keys = await down.mf.getKVNamespace('HOLD_KEYS');
check('its key is outside the database',
  (await keys.list()).keys.length === 1);
check('provider down: taken and held', r.status === 200
  && kept.length === 1 && kept[0].tries === 1, JSON.stringify(kept));
down.mail.up = true;
const worker = await down.mf.getWorker();
await worker.scheduled({ cron: '0 * * * *' });
check('the scheduled run delivers it and deletes the copy',
  down.mail.sent.length === 1 && (await held(down.mf)).length === 0,
  `${down.mail.sent.length} ${JSON.stringify(await held(down.mf))}`);
check('the key is gone with it', (await keys.list()).keys.length === 0);
check('the mail carries the message', down.mail.mails[0]?.text
  .includes('TEST enquiry'), down.mail.mails[0]?.subject);
await down.mf.dispose();

out.push(failed ? `${failed} FAILED` : 'all passed');
console.log(out.join('\n'));
fs.writeFileSync(`${here}site-inbox.txt`, `${out.join('\n')}\n`);
process.exitCode = failed ? 1 : 0;
