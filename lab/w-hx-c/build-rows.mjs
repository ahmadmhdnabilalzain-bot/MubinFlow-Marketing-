#!/usr/bin/env node
// Builds org/horizonx-catalogue/c.json from the captures, the probes and
// the claim files. Run from the repository root after pack-shots.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { P, TOOL_WORDS } from './holders.mjs';
import { behaviour, chunk, classify, clip, controlLine, licenceOf, priceOf, wrap }
  from './lib-rows.mjs';

const HERE = 'lab/w-hx-c';
const urls = fs.readFileSync(`${HERE}/urls.txt`, 'utf8').split('\n')
  .filter(Boolean);
const log = new Map();
for (const l of fs.readFileSync(`${HERE}/capture-log.jsonl`, 'utf8')
  .split('\n').filter(Boolean)) {
  const r = JSON.parse(l);
  if (r.ok || !log.has(r.url)) log.set(r.url, r);
}
const jread = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : null);
const tread = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');

const merge = (...hs) => hs.reduce((a, h) => ({
  ours: [...(a.ours || []), ...(h.ours || [])],
  ...(h.gap ? { gap: h.gap } : a.gap ? { gap: a.gap } : {}) }), {});

export function holderFor(row) {
  const { family: f, kind: k, slug } = row;
  if (f === 'tool-editor') {
    if (slug === 'svg-to-3d') return P.svg3d;
    if (/loader|button|check|switch|slider|tooltip|toggle|menu|nav|tab|input|form|card|dock|accordion/
      .test(slug)) return P.micro;
    for (const [re, key] of TOOL_WORDS) if (re.test(slug)) return P[key];
    return P.micro;
  }
  if (f === 'texture') return P.texture;
  if (f === 'image-effect') return P.texture;
  const byFamily = { shader: P.shader, mockup: P.mockup, cursor: P.cursor,
    orb: P.orb, sound: P.sound, icon: P.icon, logo: P.logo,
    'game-asset': P.game, '3d-site': P.env3d, template: P.catalogue,
    section: P.catalogue, dashboard: P.catalogue, 'ui-kit': P.catalogue,
    component: P.micro, 'design-system': P.designsystem };
  if (byFamily[f]) return byFamily[f];
  if (f === 'agent-interface') {
    return { 'figma-plugin': P.figma, 'open-source': P.oss }[k] || P.mcp;
  }
  const byKind = { 'registry-page': P.registry, 'machine-file': P.mcp, 'mcp-endpoint': P.mcp,
    affiliate: P.creators, legal: P.legal, pricing: { ours: P.pricing.ours },
    'desktop-app': P.apps, 'creator-programme': P.creators,
    community: P.community, 'language-version': P.i18n,
    '3d-model-index': P.model3d, 'collection-3d-model': P.model3d,
    comparison: merge({ ours: P.content.ours }, { ours: P.rival.ours }),
    checkout: { ours: P.pricing.ours }, 'sign-in': { ours:
      ['packages/signup/src/index.ts'] } };
  if (byKind[k]) return byKind[k];
  if (f === 'docs') return { ours: P.content.ours };
  if (['article', 'blog-index', 'index', 'site-page'].includes(k)) {
    return { ours: P.content.ours };
  }
  return P.catalogue;
}

function dirOf(url) {
  const u = new URL(url);
  const p = u.pathname + u.search;
  return `${HERE}/shots/${p === '/' ? 'root' : p.slice(1)
    .replace(/[?=&]/g, '_')}`;
}

function captureOf(url, dir, kind) {
  if (kind === 'machine-file') {
    const f = `${HERE}/shots/machine${new URL(url).pathname}`;
    return fs.existsSync(f) ? { text: chunk(f) }
      : { notSeen: { reason: 'file not fetched' } };
  }
  if (kind === 'mcp-endpoint') {
    return { notSeen: { reason: 'MCP endpoint: needs sign-in, not called' } };
  }
  const have = (...ns) => {
    const n = ns.find((x) => fs.existsSync(`${dir}/${x}`));
    return n ? `${dir}/${n}` : null;
  };
  const files = {
    desktop: have('desktop-first.webp', 'desktop-first.jpg'),
    desktopFull: have('desktop-full.webp'),
    phone: have('phone-first.webp', 'phone-first.jpg'),
    phoneFull: have('phone-full.webp'),
    video: have('scroll.webm', 'interaction.webm'),
    manifest: have('manifest.json'), text: have('page.md') };
  const shown = Object.values(files).some(Boolean);
  const l = log.get(url);
  if (shown) {
    const got = Object.fromEntries(Object.entries(files)
      .filter(([, v]) => v).map(([k, v]) => [k, chunk(v)]));
    if (log.get(url) && !log.get(url).ok && !files.manifest) {
      got.note = ['capture.mjs refused the page as too heavy; the first',
        'screen is from the editor probe (no sections, no full page)'];
    }
    return got;
  }
  const why = l?.skipped ? l.why
    : !l ? 'not reached within the 6-hour time limit'
      : /refused: (.*)/.exec(l.tail || '')?.[0]?.trim()
        || /failed: (.*)/.exec(l.tail || '')?.[0]?.trim()
        || 'capture did not complete';
  return { notSeen: { reason: why } };
}

function rowOf(url) {
  const u = new URL(url);
  const p = u.pathname + u.search;
  const c = classify(p);
  const dir = dirOf(url);
  const m = jread(`${dir}/manifest.json`);
  const slugFile = u.pathname === '/' ? 'root'
    : u.pathname.slice(1).replace(/\//g, '__');
  const pr = jread(`${HERE}/probes/${slugFile}.json`);
  const meta = m?.structure?.meta || {
    title: pr?.metaTitle, description: pr?.metaDesc || pr?.blurb };
  const row = { url: chunk(url), ...c };
  row.name = wrap(pr?.title || (meta.title || '').split(/ [|:] /)[0] || p);
  row.what = wrap(meta.description || firstLine(tread(`${dir}/page.md`)));
  if (row.kind === 'language-version') {
    // Their copy is not kept: this study stays UAE-only (LEDGER 4fq).
    const [, lang, ...rest] = p.split('/');
    row.name = `${lang} version of /${rest.join('/')}`;
    row.what = wrap(`Translated copy of a page, language code ${lang}; `
      + 'its words are not kept here');
  }
  const beh = behaviour(pr);
  const v = m?.views?.[0];
  row.behaviour = {
    load: beh?.load || (m ? `loads in ${m.measures?.loadMs ?? '?'} ms`
      : 'not seen'),
    scroll: v ? `page ${v.pageHeightPx}px tall on desktop; ${
      m.video ? 'recorded' : 'not recorded'}` : pr?.ok
      ? 'single-screen editor: the settings panel scrolls' : 'not seen',
    hover: beh?.hover || 'static page, links only',
    click: beh?.click || 'follows links',
    drag: beh?.drag || 'none',
  };
  row.controls = (pr?.controls || []).map(controlLine);
  row.groups = (pr?.groups || []).filter(Boolean);
  if (row.kind === 'language-version') { row.groups = []; row.controls = []; }
  row.exports = exportsOf(pr, meta, row);
  row.licence = licenceOf(row);
  row.price = priceOf(row);
  row.capture = captureOf(url, dir, row.kind);
  const h = holderFor(row);
  if (h.ours) row.ours = h.ours;
  if (h.gap) row.gap = { reason: wrap(h.gap.reason), unit: h.gap.unit };
  return row;
}

function firstLine(t) {
  return clip(t.split('\n').map((s) => s.trim()).find((s) => s.length > 30
    && !s.startsWith('#') && !s.startsWith('[')) || '', 240);
}

function exportsOf(pr, meta, row) {
  const out = [];
  if (pr?.exportFormats?.length) out.push(`formats: ${pr.exportFormats.join(', ')}`);
  const labels = (pr?.toolbar || []).filter((t) => /^export/i.test(t));
  if (labels.length) out.push(`button: ${[...new Set(labels)].join(', ')}`);
  const e = pr?.exportPanel?.[0];
  if (e) out.push(...[].concat(wrap(`panel: ${e}`, 66)));
  const m = /export(?:ed)? as ([A-Za-z, ]+?)(?:\.|$)/.exec(meta.description || '');
  if (m && !out.length) out.push(`description says: ${m[1]}`);
  if (!out.length && ['editor', 'index'].includes(row.kind)) {
    out.push('not read: export panel not opened without a plan');
  }
  return out;
}

const MCP = jread(`${HERE}/shots/machine/.well-known/mcp.json`);
const COUNTS = { export_component: 'uses an export',
  download_library_item: 'uses a download' };

/** Inputs and limit cost of an MCP tool, from the public manifest. */
function toolFacts(quoteText) {
  const name = /^([a-z_]+):/.exec(quoteText)?.[1];
  const t = MCP?.tools?.find((x) => x.name === name);
  if (!t) return {};
  return { tool: name, counts: COUNTS[name] || 'never counts',
    inputs: t.inputs.map((i) => clip(`${i.name} (${
      i.required ? 'required' : 'optional'}): ${i.detail}`, 74)) };
}

export function claimRows(dir) {
  const rows = [];
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.txt'))) {
    const blocks = tread(`${dir}/${f}`).split(/^@ /m).slice(1);
    for (const b of blocks) {
      const [head, ...rest] = b.trimEnd().split('\n');
      const [page, holder, kind] = head.split('|').map((s) => s.trim());
      const lines = rest.filter((l) => !l.startsWith('('));
      const focus = rest.find((l) => l.startsWith('('));
      const h = P[holder];
      if (!h) throw new Error(`${f}: no holder ${holder}`);
      rows.push({ id: `claim-${String(rows.length + 1).padStart(3, '0')}`,
        url: chunk(`https://horizonx.so${page}`), family: 'claim', kind,
        quote: wrap(lines.join(" "), 58),
        ...(kind === 'tool' ? toolFacts(lines.join(' ')) : {}),
        ...(focus ? { focus:
          focus.slice(1, -1) } : {}),
        ...(h.ours ? { ours: h.ours } : {}),
        ...(h.gap ? { gap: { reason: wrap(h.gap.reason), unit: h.gap.unit } } : {}) });
    }
  }
  return rows;
}

if (process.argv[1].endsWith('build-rows.mjs')) {
  // Editors and tools belong to part d: one part per URL.
  const owned = new Set();
  for (const f of ['d', 'd2', 'd3']) {
    const j = jread(`org/horizonx-catalogue/${f}.json`) || [];
    for (const r of j) {
      const u = [].concat(r.url).join('');
      owned.add(u.startsWith('/') ? `https://horizonx.so${u}` : u);
    }
  }
  const rows = urls.filter((u) => !owned.has(u)).map(rowOf);
  const claims = claimRows(`${HERE}/claims`);
  const all = [...rows, ...claims];
  fs.mkdirSync('org/horizonx-catalogue', { recursive: true });
  fs.writeFileSync('org/horizonx-catalogue/c.json',
    `${JSON.stringify(all, null, 1)}\n`);
  console.log(`rows ${rows.length}, claims ${claims.length}`);
}
