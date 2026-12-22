// The site worker bundled for the local Cloudflare runtime (workerd, via
// miniflare) with a local D1: nothing is created in any account.
import fs from 'node:fs';
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';

export const here = new URL('.', import.meta.url).pathname;
/** The configuration the site build wrote (SERVER_CONFIG names the
 * file), or one made from the sample plan. */
function sample() {
  const plan = JSON.parse(fs.readFileSync(new URL(
    '../../../lab/w-site-docs/samples/measurement-plan.json',
    import.meta.url), 'utf8'));
  return JSON.stringify({ events: Object.fromEntries(plan.body.events.list
    .map((e) => [e.event, e.parameters])),
  values: { language: ['en', 'ar'],
    product: ['insurance-brokers', 'marketing'] },
  form: { id: 'contact', client: 'demo-site',
    business: { en: 'Demo', ar: 'Demo' }, languages: ['en', 'ar'],
    action: '/api/forms/contact', phone: 'off', message: 'required',
    destination: 'inbox' } });
}
const config = process.env.SERVER_CONFIG
  ? fs.readFileSync(process.env.SERVER_CONFIG, 'utf8') : sample();
const src = `
import { createSiteWorker } from '../src/adapters/cloudflare-site';
import { SCHEMA } from '../src/d1-count';
import { HELD_SCHEMA } from '../src/hold';
const worker = createSiteWorker(${config.trim()} as never);
// the send_email binding, stood in: the real one cannot be made to fail
const mailed = (env: any) => (env.MAIL_STANDIN ? { ...env, EMAIL: {
  async send(m: unknown) {
    const r = await fetch('https://mail.stand-in/send', { method: 'POST',
      body: JSON.stringify(m) });
    if (!r.ok) throw Object.assign(new Error('down'), { code: 'E_DOWN' });
    return r.json();
  } } } : env);
export default { async fetch(req: Request, env: any) {
  if (new URL(req.url).pathname === '/__schema') {
    for (const q of [...SCHEMA, HELD_SCHEMA]) await env.COUNTS.prepare(q).run();
    return new Response('ok');
  }
  if (new URL(req.url).pathname === '/__counts') return Response.json(
    (await env.COUNTS.prepare('SELECT * FROM counts').all()).results);
  if (new URL(req.url).pathname === '/__held') return Response.json(
    (await env.COUNTS.prepare('SELECT * FROM held').all()).results);
  return worker.fetch(req, mailed(env));
}, scheduled: (e: unknown, env: any) => worker.scheduled(e, mailed(env)) };`;

const bundle = await build({ bundle: true, write: false, format: 'esm',
  stdin: { contents: src, resolveDir: here, loader: 'ts' },
  platform: 'node', conditions: ['workerd', 'import'], logLevel: 'error',
  banner: { js: 'import { createRequire } from "node:module";'
    + 'const require = createRequire("/");' } });
export const script = bundle.outputFiles[0].text;

/** `o`: extra bindings, a per-minute `limit`, and `outbound`, which
 * answers every request the worker makes: nothing leaves the machine. */
export const serve = (STAGE, o = {}) => new Miniflare({ modules: true,
  script, compatibilityDate: '2026-07-01',
  compatibilityFlags: ['nodejs_compat'], d1Databases: ['COUNTS'],
  kvNamespaces: ['HOLD_KEYS'],
  bindings: { ...(STAGE ? { STAGE } : {}), ...o.bindings },
  ratelimits: { CLICKS: { simple: { limit: 30, period: 60 },
    namespace_id: '1002' }, ...(o.limit ? { LIMIT: { simple:
    { limit: o.limit, period: 60 }, namespace_id: '1001' } } : {}) },
  ...(o.outbound ? { outboundService: o.outbound } : {}) });
