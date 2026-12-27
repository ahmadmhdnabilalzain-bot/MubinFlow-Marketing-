import { register } from 'tsx/esm/api';
register();
const root = new URL('../../packages/domain-connect/', import.meta.url)
  .pathname;
const { marketingDiscover } = await import(root + 'src/discover.ts');
const { dohLookup } = await import(root + 'src/doh.ts');
const { marketingLiveHttp } = await import(root + 'src/http.ts');
import fs from 'node:fs';
const [name, domain] = process.argv.slice(2);
const rec = {};
const http = async (r) => {
  let out;
  try { out = await marketingLiveHttp(r); }
  catch (e) { rec[r.url] = { error: e.message }; throw e; }
  rec[r.url] = { status: out.status,
    body: new TextDecoder().decode(out.body).slice(0, 4000) };
  return out;
};
const d = await marketingDiscover(domain, http, dohLookup(http));
const cut = (t) => t.match(/[^]{1,60}/g) ?? [];
const seen = Object.entries(rec).map(([u, v]) => {
  const { body, ...rest } = v;
  return { urlParts: cut(u), ...rest,
    ...(body === undefined ? {} : { bodyLines: cut(body) }) };
});
fs.writeFileSync(root + `tests/fixtures/${name}.json`,
  JSON.stringify({ domain, recordedAt: new Date().toISOString(), http: seen },
    null, 1) + '\n');
console.log(name, d.provider.id, d.domainConnect.offered,
  d.domainConnect.template, '|', d.domainConnect.note);
