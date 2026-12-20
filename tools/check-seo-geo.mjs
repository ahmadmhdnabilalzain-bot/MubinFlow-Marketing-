#!/usr/bin/env node
// usage: node tools/check-seo-geo.mjs <site folder or https address>
//   [--origin https://host] [--lighthouse <json or folder>]
//   [--brand "Name,Other"] [--preview] [--config file.json] [--json]
// The owner's SEO and GEO blacklist as gates (LEDGER 4tc). Reads only.
// Exit 1 on any failed gate; named gaps are printed and do not fail.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkSeoGeo, formatReport } from './lib/seo-geo-gates.mjs';

const VALUE = new Set(['--origin', '--lighthouse', '--brand', '--config']);

export function parseArgs(argv) {
  const o = { flags: new Set(), source: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (VALUE.has(a)) { o[a.slice(2)] = argv[i + 1]; i += 1; }
    else if (a.startsWith('--')) o.flags.add(a);
    else o.source ??= a;
  }
  return o;
}

export async function main(argv) {
  const o = parseArgs(argv);
  if (!o.source) {
    console.error('usage: node tools/check-seo-geo.mjs <folder|https://...> '
      + '[--origin url] [--lighthouse path] [--brand a,b] [--preview] '
      + '[--config file] [--json]');
    return 2;
  }
  const config = o.config ? JSON.parse(fs.readFileSync(o.config, 'utf8'))
    : {};
  if (o.brand) config.brand = o.brand.split(',');
  if (o.flags.has('--preview')) config.preview = true;
  const r = await checkSeoGeo(o.source, { origin: o.origin, config,
    lighthouse: o.lighthouse });
  console.log(o.flags.has('--json') ? JSON.stringify(r, null, 2)
    : formatReport(r));
  return r.ok ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; });
}
