#!/usr/bin/env node
// Fills the app's private storage with the clean cases' picture sheets.
//   node --import tsx tools/clean-pool-sheets.mjs fill [site...]
//   node --import tsx tools/clean-pool-sheets.mjs check [site...]
// `fill` puts only what is not already there with the right sha256, so
// it can be run again after any stop. A sheet on this disk is used; the
// others come from the volume on one rented machine, ended at once. The
// store is DATABASE_URL or MF_SHEETS_DIR (see lib/clean-pool-sheets).
import 'tsx';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { patient, STORE_SITE } from './clean-pool-pictures.mjs';
import { openSheetStore, readPictures, REPO, sha256 }
  from './lib/clean-pool-sheets.mjs';
import { outDir } from './lib/visit/client.mjs';
import { keepCommand, store as rent } from './lib/visit/keep-cli.mjs';
import { fetchKept } from './lib/visit/kept.mjs';
import { needsProxy } from './site-visit.mjs';

function rowsOf(root, sites) {
  const all = readPictures(root);
  const names = sites?.length ? sites : Object.keys(all);
  if (!names.length) throw new Error('no sheets are listed');
  return names.flatMap((site) => {
    if (!all[site]?.sheets?.length) {
      throw new Error(`no sheets are listed for ${site}`);
    }
    return all[site].sheets.map((row) => ({ ...row, site }));
  });
}

async function absent(store, rows) {
  const out = [];
  for (const row of rows) {
    const b = await store.get(row.sha256);
    if (!b || sha256(b) !== row.sha256) out.push(row);
  }
  return out;
}

/** The names of the sheets the store does not hold as listed. */
export async function missingSheets({ root = REPO, env = process.env,
  sites } = {}) {
  const store = await openSheetStore(env);
  try {
    return (await absent(store, rowsOf(root, sites)))
      .map((r) => `${r.site}/${r.file}`);
  } finally {
    await store.close();
  }
}

/** Reads a sheet from this disk, or else from the volume; the machine
 * is rented once, at the first sheet that needs it. */
export function volumeSource(root, lane = 'sheets', d = { rent, fetchKept,
  stop: () => keepCommand('kept', ['stop'], lane, {}) }) {
  let machine;
  return {
    read: async (row) => {
      const here = path.join(root, 'clean-pool', 'websites', 'pictures',
        row.site, row.file);
      if (fs.existsSync(here)) {
        const b = fs.readFileSync(here);
        if (sha256(b) === row.sha256) return b;
      }
      if (!row.stored) throw new Error('it was never kept on the volume');
      machine ??= d.rent(lane);
      const s = await machine;
      const which = `${STORE_SITE}/${row.stored}`;
      const file = await patient(d, which,
        () => d.fetchKept(s, which, outDir(`${lane}-sheets`)));
      return fs.readFileSync(file);
    },
    close: async () => {
      if (machine) await machine.then(() => d.stop(), () => {});
    },
  };
}

async function putOne(store, source, row) {
  const bytes = await source.read(row);
  if (sha256(bytes) !== row.sha256) {
    throw new Error('sha256 differs from pictures.json');
  }
  await store.put(bytes);
}

export async function fill({ root = REPO, env = process.env, sites,
  source = volumeSource, say = () => {} } = {}) {
  const rows = rowsOf(root, sites);
  const store = await openSheetStore(env);
  try {
    const wanted = await absent(store, rows);
    const result = { present: rows.length - wanted.length, put: 0,
      missing: [] };
    if (!wanted.length) return result;
    const from = source(root);
    try {
      for (const row of wanted) {
        try {
          await putOne(store, from, row);
          result.put++;
          say(`${result.put}/${wanted.length} ${row.site}/${row.file}`);
        } catch (e) {
          result.missing.push(`${row.site}/${row.file}: ${e.message}`);
        }
      }
    } finally {
      await from.close();
    }
    return result;
  } finally {
    await store.close();
  }
}

export async function main([cmd, ...sites]) {
  if (cmd === 'check') {
    const missing = await missingSheets({ sites });
    if (missing.length) process.exitCode = 1;
    return { missing };
  }
  if (cmd !== 'fill') throw new Error('fill [site...] | check [site...]');
  const r = await fill({ sites, say: (line) => console.error(line) });
  if (r.missing.length) process.exitCode = 1;
  return r;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (needsProxy(process.env)) {
    const r = spawnSync(process.execPath,
      [...process.execArgv, ...process.argv.slice(1)], { stdio: 'inherit',
        env: { ...process.env, NODE_USE_ENV_PROXY: '1',
          NODE_NO_WARNINGS: '1' } });
    process.exitCode = r.status ?? 1;
  } else {
    main(process.argv.slice(2)).then((r) => console.log(JSON.stringify(r)),
      (e) => {
        console.error(e.message);
        process.exitCode = 1;
      });
  }
}
