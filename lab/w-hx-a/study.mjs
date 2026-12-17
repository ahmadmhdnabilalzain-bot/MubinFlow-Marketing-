#!/usr/bin/env node
// w-hx-a: read each HorizonX /explore page in a list, keep one row,
// and save its preview and cover under shots/ (private, git-ignored).
//   NODE_USE_ENV_PROXY=1 node lab/w-hx-a/study.mjs list.txt rows.json
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SHOTS = path.join(HERE, 'shots', 'items');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, bin) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url);
      if (r.status === 200) {
        return bin ? Buffer.from(await r.arrayBuffer()) : r.text();
      }
      if (r.status !== 429 && r.status < 500) return { status: r.status };
    } catch { /* retry below */ }
    await wait(1500 * (i + 1));
  }
  return { status: 0 };
}

export function ld(html) {
  const out = [];
  const re = /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs;
  for (const m of html.matchAll(re)) {
    try { out.push(JSON.parse(m[1])); } catch { /* skip */ }
  }
  return out;
}

const text = (h) => h.replace(/<script.*?<\/script>/gs, ' ')
  .replace(/<style.*?<\/style>/gs, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const spec = (t, k) => new RegExp(`${k} ([^]*?) (?:Category|Subcategory`
  + `|Format|Delivery|File size|Version|Updated|Compatibility|Share)`)
  .exec(t)?.[1]?.trim();

const SPECS = ['Category', 'Subcategory', 'Format', 'Delivery',
  'File size', 'Version', 'Updated', 'Compatibility'];

/** Own-item files on the CDN (cover, gallery, preview video, glb). */
export function mediaOf(html, slug) {
  const re = /https:\/\/cdn\.horizonx\.so\/([^"'\s,)]+)/g;
  const seen = new Set();
  for (const m of html.matchAll(re)) {
    const u = m[0].replace(/&amp;.*/, '');
    if (!m[1].startsWith(`${slug}/`) || /-w\d+\.\w+$/.test(u)) continue;
    if (/\.(webp|png|jpe?g|mp4|webm|mp3|glb|gif)$/.test(u)) seen.add(u);
  }
  return [...seen].slice(0, 8);
}

export function specsOf(t) {
  const out = {};
  for (const k of SPECS) {
    const v = spec(t, k);
    if (v && v.length < 120) out[k] = v;
  }
  return out;
}

export function parse(url, html) {
  const nodes = ld(html).flatMap((x) => x['@graph'] ?? [x]);
  const a = nodes.find((n) => /Audio|Product|Creative|Software|3DModel/
    .test(String(n['@type']))) ?? {};
  const t = text(html);
  const faq = nodes.find((n) => n['@type'] === 'FAQPage');
  const inc = /Included: (.*?)\.(?:\s|$)/
    .exec(faq?.mainEntity?.[0]?.acceptedAnswer?.text ?? '');
  return { url, type: a['@type'] ?? null, name: a.name ?? null,
    description: a.description ?? null, duration: a.duration ?? null,
    keywords: a.keywords ?? null, licenceUrl: a.license ?? null,
    access: a.conditionsOfAccess ?? null, contentUrl: a.contentUrl ?? null,
    cover: a.image?.[0] ?? null, format: spec(t, 'Format') ?? null,
    fileSize: spec(t, 'File size') ?? null,
    updated: spec(t, 'Updated') ?? null,
    category: spec(t, 'Category') ?? null,
    subcategory: spec(t, 'Subcategory') ?? null,
    included: inc ? inc[1].split(/, | and /) : null,
    licenceText: /License ([^]*?) (?:Tags|In collections)/.exec(t)?.[1]
      ?.trim().slice(0, 160) ?? null,
    breadcrumb: nodes.find((n) => n['@type'] === 'BreadcrumbList')
      ?.itemListElement?.map((i) => i.name) ?? null,
    specs: specsOf(t), media: mediaOf(html, url.split('/').pop()),
    built: /Built with ([^.]*)\./.exec(t)?.[1] ?? null,
    overview: /Overview (.*?)(?: Highlights| What's included| Preview)/
      .exec(t)?.[1]?.slice(0, 400) ?? null,
    video: /<video[^>]*poster/.test(html), pricing: /\$\d+(?:\.\d+)?\s*\/\s*year/.exec(t)?.[0] ?? null };
}

async function save(row, slug) {
  const dir = path.join(SHOTS, slug);
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  const list = [['preview', row.contentUrl], ['cover', row.cover],
    ...row.media.map((u) => ['media', u])];
  const done = new Set();
  for (const [k, u] of list) {
    if (!u || done.has(u)) continue;
    done.add(u);
    const b = await get(u, true);
    if (!Buffer.isBuffer(b)) { row[`${k}Status`] = b.status; continue; }
    const f = path.join(dir, path.basename(new URL(u).pathname));
    fs.writeFileSync(f, b);
    files.push({ path: path.relative(path.join(HERE, '../..'), f),
      sha: crypto.createHash('sha256').update(b).digest('hex') });
  }
  return files;
}

async function one(url) {
  const cache = path.join(SHOTS, url.split('/').pop(), 'row.json');
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache));
  const row = await fresh(url);
  if (!row.notSeen) fs.writeFileSync(cache, JSON.stringify(row));
  return row;
}

async function fresh(url) {
  const html = await get(url);
  if (typeof html !== 'string') return { url, notSeen: `HTTP ${html.status}` };
  const row = parse(url, html);
  row.files = await save(row, url.split('/').pop());
  return row;
}

async function main(listFile, outFile) {
  const urls = fs.readFileSync(listFile, 'utf8').split('\n').filter(Boolean);
  const rows = new Array(urls.length);
  let next = 0;
  const worker = async () => {
    for (let i = next++; i < urls.length; i = next++) {
      rows[i] = await one(urls[i]);
      if (i % 100 === 0) console.error(`${i}/${urls.length}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  fs.writeFileSync(outFile, JSON.stringify(rows));
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  // A dropped socket can raise outside any try: log it, finish the run.
  process.on('uncaughtException', (e) => console.error('socket:', e.code));
  await main(process.argv[2], process.argv[3]);
}
