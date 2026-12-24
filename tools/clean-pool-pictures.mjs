#!/usr/bin/env node
// Numbered picture sheets for the clean pool's website cases, built from
// our own recordings and kept in the private store. Never in git.
//   sheet <site> --src <dir> [--keep] [--lane name]
//   fetch [site] [--lane name]    one store machine, ended at once
//   check                         every case file
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { planProblems, plannedSheets, rowProblems }
  from './lib/clean-pool-rows.mjs';
import { outDir } from './lib/visit/client.mjs';
import { keep, keepCommand, store } from './lib/visit/keep-cli.mjs';
import { fetchKept, upload } from './lib/visit/kept.mjs';
import { needsProxy } from './site-visit.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STORE_SITE = 'clean-pool';
export const MAX_WIDTH = 2000;
const GAP = 4;
const PARTS = 9;
const PICTURE = /\.(jpe?g|png|webp)$/i;
const base = (root) => path.join(root, 'clean-pool', 'websites');
const index = (root) => path.join(base(root), 'pictures.json');

export const sha256 = (file) => createHash('sha256')
  .update(fs.readFileSync(file)).digest('hex');

export function readIndex(root = REPO) {
  return fs.existsSync(index(root))
    ? JSON.parse(fs.readFileSync(index(root), 'utf8')) : {};
}

/** Refuses a plan a sheet cannot be made from. */
export function checkSpec(spec) {
  for (const sheet of spec.sheets ?? []) {
    const { name, cols, width, stills } = sheet;
    if (!/^[a-z]+$/.test(name ?? '')) throw new Error('a sheet needs a name');
    if (!stills?.length) throw new Error(`${name}: no stills`);
    const wide = cols * width + (cols - 1) * GAP;
    if (!(wide <= MAX_WIDTH)) {
      throw new Error(`${name}: ${wide} px is over ${MAX_WIDTH}`);
    }
    for (const s of stills) {
      const picture = PICTURE.test(s.video ?? '');
      if (picture && s.t !== undefined) {
        throw new Error(`${s.video}: a still picture has no time`);
      }
      if (path.basename(s.video ?? '') !== s.video
        || !(picture || s.t >= 0)) {
        throw new Error(`${name}: a still needs a video name and a time`);
      }
    }
  }
  if (!spec.sheets?.length) throw new Error('no sheets in the plan');
  return spec;
}

function still(src, { video, t }, number, width, to) {
  const size = Math.max(16, Math.round(width / 40));
  const picture = PICTURE.test(video);
  const label = `${number} · ${picture ? 'still' : `${t.toFixed(1)}s`}`;
  const seek = picture ? [] : ['-ss', String(t)];
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...seek, '-i',
    path.join(src, video), '-frames:v', '1', '-vf',
    `scale=${width}:-2,drawtext=text='${label}':fontcolor=yellow`
    + `:box=1:boxcolor=black@0.75:boxborderw=4:fontsize=${size}`
    + ':x=w-tw-8:y=h-th-8', to]);
  if (!fs.existsSync(to)) {
    throw new Error(`${video} has no picture at ${t ?? 0} s`);
  }
}

/** Builds one sheet; stills are numbered from `first` upwards. */
export function buildSheet(sheet, src, to, first) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
  try {
    sheet.stills.forEach((s, i) => still(src, s, first + i, sheet.width,
      path.join(work, `${String(i + 1).padStart(3, '0')}.png`)));
    const rows = Math.ceil(sheet.stills.length / sheet.cols);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i',
      path.join(work, '%03d.png'), '-vf',
      `tile=${sheet.cols}x${rows}:padding=${GAP}:color=black`,
      '-frames:v', '1', '-c:v', 'libwebp', '-quality', '86', to]);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

/** Builds every sheet of a site and writes its sha256 list. */
export function sheets(site, src, root = REPO) {
  const plan = path.join(base(root), 'sheets', `${site}.json`);
  const spec = checkSpec(JSON.parse(fs.readFileSync(plan, 'utf8')));
  const made = plannedSheets(site, spec).map(({ file, stills, sheet }) => {
    const to = path.join(base(root), 'pictures', site, file);
    buildSheet(sheet, src, to, stills[0]);
    return { file, stills, sha256: sha256(to), bytes: fs.statSync(to).size };
  });
  writeIndex(root, site, made);
  return made;
}

function writeIndex(root, site, list) {
  const all = { ...readIndex(root), [site]: { sheets: list } };
  fs.writeFileSync(index(root), `${JSON.stringify(all, null, 1)}\n`);
}

const stopStore = (lane) => keepCommand('kept', ['stop'], lane, {});

/** A machine that has just started may answer 404 for a short while:
 * run again for up to a minute, then fail. */
export async function patient(d, what, run) {
  const clock = d.clock ?? Date.now;
  const sleep = d.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const end = clock() + 60_000;
  for (;;) {
    try {
      return await run();
    } catch (e) {
      if (!/answered 404/.test(e.message)) throw e;
      if (clock() >= end) {
        throw new Error(`${e.message}, still after 60 s: ${what}`);
      }
      await sleep(5000);
    }
  }
}

/** Uploads the files, sending again only those the store refused. */
async function keepAll(d, s, files, lane) {
  const read = (...a) => patient(d, a[1], () => d.fetchKept(...a));
  const names = new Map();
  await patient(d, 'upload', async () => {
    const left = files.filter((f) => !names.has(f));
    const r = await d.keep(s, STORE_SITE, left, lane,
      { upload: d.upload, fetchKept: read });
    const refused = new Set(r.failed.map((x) => x.file));
    left.filter((f) => !refused.has(f))
      .forEach((f, i) => names.set(f, r.kept[i].name));
    if (r.failed.length) throw new Error(`not kept: ${r.failed[0].why}`);
  });
  return files.map((f) => names.get(f));
}

/** Uploads the built sheets and notes the store's name for each. */
export async function keepSheets(site, lane, root = REPO,
  d = { store, keep, stop: stopStore, upload, fetchKept }) {
  const list = readIndex(root)[site]?.sheets;
  if (!list) throw new Error(`${site} has no sheets: run "sheet" first`);
  const files = list.map((s) => path.join(base(root), 'pictures', site,
    s.file));
  const s = await d.store(lane);
  try {
    const stored = await keepAll(d, s, files, lane);
    const named = list.map((x, i) => ({ ...x, stored: stored[i] }));
    writeIndex(root, site, named);
    return named.map((x) => `${STORE_SITE}/${x.stored}`);
  } finally {
    await d.stop(lane);
  }
}

/** Brings every listed sheet back, sha256 checked, on one machine. */
export async function fetchSheets(site, lane, root = REPO,
  d = { store, fetchKept, stop: stopStore }) {
  const all = readIndex(root);
  const wanted = site ? [site] : Object.keys(all);
  const rows = wanted.flatMap((name) => {
    if (!all[name]) throw new Error(`no sheets listed for ${name}`);
    return all[name].sheets.map((x) => ({ ...x, site: name }));
  });
  if (!rows.length) throw new Error('no sheets are listed');
  if (rows.some((x) => !x.stored)) throw new Error('a sheet was never kept');
  const s = await d.store(lane);
  try {
    const temp = outDir(`${lane}-sheets`);
    const got = [];
    for (const x of rows) {
      const which = `${STORE_SITE}/${x.stored}`;
      const from = await patient(d, which,
        () => d.fetchKept(s, which, temp));
      if (sha256(from) !== x.sha256) {
        throw new Error(`${x.file}: sha256 differs from pictures.json`);
      }
      const to = path.join(base(root), 'pictures', x.site, x.file);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      got.push(path.relative(root, to));
    }
    return got;
  } finally {
    await d.stop(lane);
  }
}

/** The text of part `n`, without its heading. */
const part = (text, n) => text.split(/^## /m)
  .find((p) => p.startsWith(`${n}. `)) ?? '';
const dataRows = (text) => text.split('\n')
  .filter((l) => l.startsWith('|')).length - 2;

/** What is wrong with one case; empty when nothing is. With the sheet
 * plan, part 3's numbers and seconds are compared with it. */
export function caseProblems(text, sheetList = [], spec) {
  const lines = text.replace(/\n$/, '').split('\n');
  const found = [];
  if (lines.length < 60 || lines.length > 130) {
    found.push(`${lines.length} lines, not 60 to 130`);
  }
  if (lines.some((l) => [...l].length > 80)) {
    found.push('a line is over 80 characters');
  }
  const heads = [...text.matchAll(/^## (\d+)\. /gm)].map((m) => m[1]);
  const nine = Array.from({ length: PARTS }, (_, i) => String(i + 1));
  if (heads.join() !== nine.join()) found.push('not parts 1 to 9 in order');
  if (dataRows(part(text, 3)) < 1) found.push('part 3 has no picture table');
  if (dataRows(part(text, 5)) < 1) found.push('part 5 has no speed table');
  if (sheetList.length < 2) found.push('no picture sheets listed');
  for (const s of sheetList) {
    if (!s.stored || !/^[0-9a-f]{64}$/.test(s.sha256)) {
      found.push(`${s.file} is not kept with its sha256`);
    }
    if (!part(text, 3).includes(s.file)) {
      found.push(`part 3 does not name ${s.file}`);
    }
  }
  if (spec) {
    found.push(...rowProblems(part(text, 3), spec)
      .map((p) => `part 3: ${p}`));
  }
  return found;
}

export function check(root = REPO) {
  const dir = path.join(base(root), 'cases');
  const cases = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')
      && !['finder.md', 'index.md'].includes(f)) : [];
  if (!cases.length) throw new Error('no cases to check');
  const all = readIndex(root);
  const gone = Object.keys(all).filter((s) => !cases.includes(`${s}.md`))
    .map((s) => `${s}.md: listed, but no case`);
  return gone.concat(cases.flatMap((f) => {
    const site = f.slice(0, -3);
    const plan = path.join(base(root), 'sheets', `${site}.json`);
    const spec = fs.existsSync(plan)
      ? JSON.parse(fs.readFileSync(plan, 'utf8')) : undefined;
    const found = caseProblems(fs.readFileSync(path.join(dir, f), 'utf8'),
      all[site]?.sheets, spec);
    if (!spec) found.push('no sheet plan to compare part 3 with');
    else if (all[site]) {
      found.push(...planProblems(site, spec, all[site].sheets));
    }
    return found.map((p) => `${f}: ${p}`);
  }));
}

export async function main(argv, root = REPO) {
  const [cmd, ...rest] = argv;
  const opt = (k) => (rest.includes(`--${k}`)
    ? rest[rest.indexOf(`--${k}`) + 1] : undefined);
  const lane = opt('lane') ?? 'main';
  const site = rest[0]?.startsWith('--') ? undefined : rest[0];
  if (cmd === 'sheet') {
    if (!site || !opt('src')) throw new Error('sheet <site> --src <dir>');
    const made = sheets(site, opt('src'), root);
    return rest.includes('--keep') ? keepSheets(site, lane, root) : made;
  }
  if (cmd === 'fetch') return fetchSheets(site, lane, root);
  if (cmd === 'check') {
    const found = check(root);
    if (found.length) throw new Error(found.join('\n'));
    return 'every case passes';
  }
  throw new Error('sheet <site> --src <dir> | fetch [site] | check');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (needsProxy(process.env)) {
    const r = spawnSync(process.execPath, process.argv.slice(1), {
      stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1',
        NODE_NO_WARNINGS: '1' } });
    process.exitCode = r.status ?? 1;
  } else {
    main(process.argv.slice(2)).then((r) => console.log(
      typeof r === 'string' ? r : JSON.stringify(r)), (e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
  }
}
