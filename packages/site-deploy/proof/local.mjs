// The site worker bundled for the local Cloudflare runtime (workerd, via
// miniflare) with a local D1: nothing is created in any account.
import { build } from 'esbuild';
import { Miniflare } from 'miniflare';

export const here = new URL('.', import.meta.url).pathname;
const src = `
import { createSiteWorker } from '../src/adapters/cloudflare-site';
import { SCHEMA } from '../src/d1-count';
import { eventsOf } from '../src/site-count';
import plan from '../../../lab/w-site-docs/samples/measurement-plan.json';
const worker = createSiteWorker({ events: eventsOf(plan as never),
  values: { language: ['en', 'ar'],
    product: ['insurance-brokers', 'marketing'] },
  form: { id: 'contact', client: 'demo-site',
    business: { en: 'Demo', ar: 'العرض' }, languages: ['en', 'ar'],
    action: '/api/forms/contact', phone: 'optional', message: 'optional',
    destination: 'inbox', inbox: { to: 'preview@demo.example' } } as never });
export default { async fetch(req: Request, env: any) {
  if (new URL(req.url).pathname === '/__schema') {
    for (const q of SCHEMA) await env.COUNTS.prepare(q).run();
    return new Response('ok');
  }
  if (new URL(req.url).pathname === '/__counts') return Response.json(
    (await env.COUNTS.prepare('SELECT * FROM counts').all()).results);
  return worker.fetch(req, env);
} };`;

const bundle = await build({ bundle: true, write: false, format: 'esm',
  stdin: { contents: src, resolveDir: here, loader: 'ts' },
  platform: 'node', conditions: ['workerd', 'import'], logLevel: 'error',
  banner: { js: 'import { createRequire } from "node:module";'
    + 'const require = createRequire("/");' } });
export const script = bundle.outputFiles[0].text;

export const serve = (STAGE) => new Miniflare({ modules: true, script,
  compatibilityDate: '2026-07-01', compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['COUNTS'], bindings: STAGE ? { STAGE } : {},
  ratelimits: { LIMIT: { namespace_id: '1001',
    simple: { limit: 6, period: 60 } } } });
