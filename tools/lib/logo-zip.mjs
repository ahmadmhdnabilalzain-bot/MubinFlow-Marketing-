// The logo delivery zip: every file of the kit, the usage guide in
// the client's languages and a README, made with the same zip writer as the
// website's zip (packages/marketing zip-write.ts).
import './logo-tsx.mjs';
import { createHash } from 'node:crypto';
import { guideFiles, readme } from './logo-guide.mjs';
import { languagesOf } from './social-languages.mjs';

const Z = await import(new URL(
  '../../packages/marketing/src/marketing/services/zip-write.ts',
  import.meta.url).href);

/** Zip of the kit's files plus guide and README; the listing says what
 * is in it. Refuses a kit that holds a guide or README of its own. */
export function buildLogoZip(name, files, languages) {
  const langs = languagesOf({ languages });
  const stamp = files.some((f) => f.path.startsWith('stamp/'));
  const own = guideFiles(name, langs, stamp);
  for (const f of [...own, { path: 'README.txt' }]) {
    if (files.some((x) => x.path === f.path)) {
      throw new Error(`the kit already holds ${f.path}`);
    }
  }
  const body = [...files, ...own];
  const rd = Buffer.from(readme(name, [...body.map((f) => f.path),
    'README.txt'], langs));
  const all = [...body, { path: 'README.txt', bytes: rd }];
  const bytes = Z.marketingZip(all);
  return { bytes, sha256: createHash('sha256').update(bytes).digest('hex'),
    listing: all.map((f) => ({ path: f.path, bytes: f.bytes.length })) };
}
