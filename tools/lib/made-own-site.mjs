// Imported by a launch test. No order of our own site is recorded, so
// the product lets none go live; inside this test process alone, a made-up
// order stands for it. No setting or variable can do this in the product.
import { registerHooks } from 'node:module';

export const MADE_OWN_SITE = 'nakhla-own-site';

registerHooks({ load(url, context, next) {
  if (!url.split('?')[0].endsWith('/site-deploy/src/own-site-order.ts')) {
    return next(url, context);
  }
  return { format: 'module', shortCircuit: true,
    source: `export const OWN_SITE_ORDER = '${MADE_OWN_SITE}';` };
} });
