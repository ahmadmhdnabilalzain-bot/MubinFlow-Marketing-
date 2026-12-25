#!/usr/bin/env node
// Makes the kit and the zip again from an order folder's recorded
// route, sheet and corrections, with no model call: the same files a
// run made, with today's kit code. Used to check a finished run.
//   node --import tsx tools/logo-remake.mjs <order-folder>
import 'tsx';
import './lib/logo-tsx.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { currentRoute, orderStore, picturesOf } from './lib/logo-run.mjs';
import { makeKit } from './lib/logo-kit.mjs';
import { buildLogoZip } from './lib/logo-zip.mjs';

const st = orderStore(path.resolve(process.argv[2]));
const sheet = st.get('sheet.json');
const kit = await makeKit(currentRoute(st), sheet, picturesOf(st));
const zip = buildLogoZip(sheet.tradeName.en, kit.files,
  sheet.languages);
fs.rmSync(path.join(st.dir, 'kit'), { recursive: true, force: true });
for (const f of kit.files) st.save(`kit/${f.path}`, f.bytes);
st.save('delivery/logo-kit.zip', zip.bytes);
st.put('delivery/listing.json', { sha256: zip.sha256, files: zip.listing });
console.log(`remade: ${zip.listing.length} files, ${kit.checks.length} `
  + `kit checks, all ok: ${kit.checks.every((c) => c.ok)}, `
  + `zip ${zip.bytes.length} bytes sha256 ${zip.sha256}`);
