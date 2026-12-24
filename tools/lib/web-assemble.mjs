// The assembler (R2, LEDGER 4vy): takes the page the model made, finds
// the block mounts it placed, refuses what is wrong in words, builds
// ONE runtime with only the blocks the page uses (esbuild, from our own
// workspace packages, no CDN, no request at run time but the order's
// own files), writes it beside the page and adds one script tag whose
// hash stands in a Content-Security-Policy meta. The model's own script
// is refused earlier (pageFaults); assembledFaults checks this result.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { catalogue, parseMounts, placeFiles, plainOf, schemaTools, langAt }
  from './web-mounts.mjs';
import { webBFaults } from './web-keys-check.mjs';
import { PROP_SETS, propsText, withEnumRef } from './web-enums.mjs';
import { ADAPTERS, HINTS, PICTURE_HOST, UNPLACEABLE }
  from './web-runtime/registry.mjs';
import { mediaChecks } from './web-media-files.mjs';
import { stageFaults } from './web-runtime/stage/checks.mjs';
import { runtimeSource, bundle } from './web-bundle.mjs';
import { pauseWords } from './web-words.mjs';
import { shapeOf } from './web-bake.mjs';
import { bakeAll, BAKED_VIDEO, BAKES } from './web-bake-blocks.mjs';
import { fillFaults } from './web-fill.mjs';
import { NOTES } from './web-notes.mjs';
import { scanText } from '../check-ui-bans.mjs';
import { withoutUnfiled } from './web-claims.mjs';
import { codeFaults } from './code-look.mjs';
import { DRAWN_BLOCKS, drawnFaults } from './drawn-objects.mjs';
import { iconMarks } from './site-build/social.mjs';
import { lateName, splitRuntime, sri } from './web-split.mjs';

export const RUNTIME = 'mf-runtime.js';
/** Gzip bytes: the blocks' own declared budgets summed, and the whole
 * runtime with its engines (three.js and the like) bundled in. */
// mounts: a browser keeps only about 8 to 16 live GPU contexts on a
// page and drops the oldest, so a ninth drawing block can go blank
export const LIMITS = { declared: 120000, runtime: 450000, mounts: 8 };

const ids = (s) => [...s.matchAll(/'(sha256-[A-Za-z0-9+/=]+)'/g)]
  .map((m) => m[1]);
/** Lead ruling: only a page that places the ktx2-model block may carry
 * 'wasm-unsafe-eval' (the Meshopt decoder is WebAssembly). The Basis
 * transcoder also needs 'unsafe-eval' (embind builds functions from
 * strings), which no page may carry: see the ktx2 adapter. */
export const WASM_BLOCK = 'ktx2-model';
export const WASM_SRC = '\'wasm-unsafe-eval\'';
export const cspOf = (hashes, wasm = false) => ['default-src \'none\'',
  `script-src ${[hashes].flat().map((h) => `'${h}'`).join(' ')}${
    wasm ? ` ${WASM_SRC}` : ''}`,
  'style-src \'unsafe-inline\'',
  'img-src \'self\' data: blob:', 'media-src \'self\' blob:',
  'connect-src \'self\' blob: data:', 'font-src \'self\' data:',
  'worker-src blob:', 'manifest-src \'self\'', 'base-uri \'none\'',
  'form-action \'self\''
].join('; ');

/** Props with a space written \u0020 so no later line wrap can cut a
 * string; JSON.parse reads it back the same. */
const jsonOf = (o) => JSON.stringify(o).replace(/ /g, '\\u0020')
  .replace(/'/g, '\\u0027');

function refuse(d, m) {
  if (!d) return [`unknown block "${m.id}": it is not in the catalogue`];
  if (d.kind === 'bake') return [`${d.id}: a bake block runs at build `
    + 'time; it is not placed as a mount'];
  if (UNPLACEABLE[d.id]) return [`${d.id}: it cannot be placed on a `
    + `client page: ${UNPLACEABLE[d.id]}`];
  return ADAPTERS[d.id] ? [] : [`${d.id}: the catalogue lists it but the `
    + 'page runtime has no adapter for it yet'];
}

/** Checks one mount; { faults, props } (props are complete). */
async function check(m, cat, { files = [], dir, onFile }) {
  if (m.broken) return { faults: [`a mount of "${m.id}" is never closed`] };
  // a clip the bake step made: its own mount, played by the runtime
  if (m.id === BAKED_VIDEO) return { faults: [], props: {},
    d: { id: m.id, kind: 'markup', budget: { gzipBytes: 600 } } };
  const d = cat.get(m.id);
  const bad = refuse(d, m);
  if (bad.length) return { faults: bad };
  const t = await schemaTools();
  let given = {};
  try { given = m.propsText ? JSON.parse(m.propsText) : {}; } catch {
    return { faults: [`${m.id}: data-mf-props is not valid JSON`] };
  }
  if (!given || typeof given !== 'object' || Array.isArray(given)) {
    return { faults: [`${m.id}: data-mf-props must be an object`] };
  }
  const faults = withEnumRef(d, t.validateValue(d.props, given,
    `${m.id}.props`));
  const full = { ...t.defaultsOf(d.props), ...given };
  try {
    return await rest(m, d, { given, full, faults }, { files, dir, onFile });
  } catch (e) {
    // props the schema already refused must not crash a later check
    if (faults.length) return { d, faults, props: full };
    throw e;
  }
}

/** The checks past the schema: files, stage, fill and media. */
async function rest(m, d, { given, full, faults }, { files, dir, onFile }) {
  const placed = d.id === 'hls-film' ? { props: full, faults: [] }
    : placeFiles(d, full, files);
  faults.push(...placed.faults);
  faults.push(...await stageFaults(d, full, m.inner, files, onFile));
  faults.push(...await fillFaults(d.id, m.inner, given, full, files));
  const media = faults.length ? { faults: [], extra: {} }
    : await webBFaults(d, placed.props, m.inner, { files, dir })
      ?? mediaChecks(d, placed.props, { files, dir, model:
        /\sdata-mf-model\s*=\s*"([^"]*)"/i.exec(m.open)?.[1] });
  faults.push(...media.faults);
  if (!plainOf(m.inner) && !/<img\b/i.test(m.inner)) {
    faults.push(`${m.id}: the mount holds no fallback content (the page `
      + 'must read without script)');
  }
  return { d, faults, props: { ...placed.props, ...media.extra } };
}

const checkAll = (mounts, cat, ctx) => Promise.all(mounts.map((m) =>
  check(m, cat, ctx)));

const declared = (rows) => rows.reduce((n, r) => n + r.d.budget.gzipBytes, 0);

const head = (html, add) => html.replace(/<\/head>/i, `${add}\n</head>`);

/** The page's own markup and script, under the one code check. The
 * order's SVG files are its logo files; they may be inline. */
function pageFaults(html, { files = [], dir }) {
  const logos = files.filter((f) => /\.svg$/i.test(f)).map((f) =>
    path.resolve(dir ?? '.', f)).filter((f) => fs.existsSync(f))
    .map((f) => fs.readFileSync(f, 'utf8'));
  return codeFaults([{ path: 'page.html', text: html }],
    { icons: [...iconMarks(), ...logos] });
}

/** Assembles the page. `ctx`: { dir, files, catalogueFile, limits,
 * shape, onFile, split } (split: a heavy runtime loads after the page, as
 * every built site asks; files: paths of the order's files in the folder;
 * onFile: the client's filed testimonials and prices, web-facts.mjs). */
export async function assemble(html, ctx) {
  const lim = { ...LIMITS, ...ctx.limits };
  const cat = catalogue(ctx.catalogueFile);
  // a clip mount is made by the build from a bake block, never written
  if (parseMounts(html).some((m) => m.id === BAKED_VIDEO)) return {
    ok: false, faults: [`${BAKED_VIDEO}: the build makes this mount from `
      + 'a video-fx-clip or mockup-screen-clip; do not write it'] };
  // refused before any bake step spends work on it
  const drawn = [...drawnFaults(parseMounts(html), ctx),
    ...pageFaults(html, ctx)];
  if (drawn.length) return { ok: false, faults: drawn };
  const made = await bakeAll(html, ctx, cat);
  if (made.faults.length) return { ok: false, faults: made.faults };
  html = made.html;
  const left = withoutUnfiled(html, ctx.onFile);
  html = left.html;
  const { notes } = left;
  const mounts = parseMounts(html);
  if (!mounts.length) return { ok: true, html, baked: made.baked, notes,
    blocks: made.baked.map((b) => b.id) };
  const rows = await checkAll(mounts, cat, ctx);
  const faults = rows.flatMap((r) => r.faults);
  // the page's script runs every mount it finds, so a mount hidden in
  // another's fallback would run with none of the checks above
  for (const m of mounts) {
    if (!m.broken && INNER.test(m.inner)) faults.push(`${m.id}: a block is `
      + 'placed inside its fallback; place blocks side by side');
  }
  // markup and section blocks hold no GPU context: only bytes are counted
  const live = rows.filter((r) => r.d?.kind !== 'markup'
    && r.d?.family !== 'section').length;
  if (live > lim.mounts) faults.push(`the page places ${live} blocks `
    + `that draw; ${lim.mounts} is the most`);
  if (!faults.length && declared(rows) > lim.declared) faults.push(
    `the blocks declare ${declared(rows)} gzip bytes; the page may carry `
    + `${lim.declared}`);
  if (faults.length) return { ok: false, faults };
  const done = await place(html, mounts, rows, ctx);
  if (done.faults.length) return { ok: false, faults: done.faults };
  const scenes = rows.some((r) => r.d?.id === 'layer-stack'
    && /"scene"\s*:/.test(JSON.stringify(r.props)));
  // a site of several pages gives each page its own runtime file
  const file = ctx.runtime ?? RUNTIME;
  const code = await bundle(runtimeSource(done.entries, done.shapes,
    await pauseWords(), scenes));
  const { hashes } = splitRuntime(ctx.dir, file, code, ctx.split);
  const wasm = mounts.some((m) => m.id === WASM_BLOCK);
  const [hash] = hashes;
  const tag = `<meta http-equiv="Content-Security-Policy"\n content="${
    cspOf(hashes, wasm)}">\n<script src="${file}" defer\n integrity="${
    hash}"></script>`;
  const out = assembledFaults(head(done.html, tag), ctx.dir, lim, file,
    ctx.files ?? []);
  return out.length ? { ok: false, faults: out } : { ok: true,
    html: head(done.html, tag), baked: made.baked, notes,
    blocks: [...new Set([...mounts.map((m) => m.id),
      ...made.baked.map((b) => b.id)])],
    runtime: { file, hash, gzip: zlib.gzipSync(code).length,
      bytes: code.length }, declared: declared(rows) };
}

const INNER = /<[a-z][^>]*\sdata-mf-block\s*=/i;
const PROPS_ATTR = /\sdata-mf-props\s*=\s*("[^"]*"|'[^']*')/i;
const AT_ATTR = /\sdata-mf-at\s*=\s*("[^"]*"|'[^']*')/i;

/** A block's words follow the page unless the maker named a `lang`. */
function inPageLang(props, d, m, html) {
  // a baked clip's mount has no catalogue entry of its own
  if (!d?.props?.properties?.lang) return props;
  let given = {};
  try { given = JSON.parse(m.propsText || '{}'); } catch { /* checked */ }
  return given.lang ? props : { ...props, lang: langAt(html, m.start) };
}

/** Rewrites every mount (last first, so the offsets hold). The model's
 * own attributes (style, class, id) stay on the mount. */
async function place(html, mounts, rows, ctx) {
  const faults = [], entries = new Set(), shapes = {};
  let out = html;
  for (let i = mounts.length - 1; i >= 0; i -= 1) {
    const { d } = rows[i];
    const m = mounts[i];
    const props = inPageLang(rows[i].props, d, m, html);
    entries.add(d.id);
    if (d.id === 'particle-form') {
      try { shapes[i] = await shapeOf(props, ctx.shape); } catch (e) {
        faults.push(`${d.id}: the word or path cannot be shaped: ${e.message}`);
      }
    }
    const open = m.open.replace(PROPS_ATTR, '').replace(AT_ATTR, '')
      .replace(/>$/, `\n data-mf-at="${i}"\n data-mf-props='${
        jsonOf(props)}'>`);
    out = out.slice(0, m.start) + open
      + out.slice(m.start + m.open.length);
  }
  return { html: out, entries: [...entries], shapes, faults };
}

/** The page's pictures that are files of its folder. */
const picturesIn = (html, dir) => [...html.matchAll(
  /<img\b[^>]*\ssrc=["']([^"']+)["']/gi)].map((m) => m[1])
  .filter((f) => !f.includes('..') && fs.existsSync(path.join(dir, f)));

/** Why an assembled page is not kept: only our script, its hash, size. */
export function assembledFaults(html, dir, lim = LIMITS, name = RUNTIME,
  files = picturesIn(html, dir)) {
  const bad = [];
  // the finished page holds no block that draws a picture from code
  bad.push(...drawnFaults(parseMounts(html), { dir, files }));
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((s) => !/\stype\s*=\s*["']?application\/ld\+json["'\s>]/i
      .test(`${s[1]} `));
  if (!/<[a-z][a-z0-9]*\b[^>]*\sdata-mf-block/i.test(html)) {
    if (scripts.length) bad.push('a script on a page with no block');
    return bad;
  }
  if (scripts.length !== 1) bad.push(`${scripts.length} scripts; only ours`);
  const mine = scripts[0];
  if (mine && (mine[2].trim() || !new RegExp(`\\ssrc="${name}"`).test(
    mine[1]))) bad.push(`the one script must be the file ${name}, `
    + 'not inline code');
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    return [...bad, `${name} is not beside the page`];
  }
  const buf = fs.readFileSync(file);
  const want = sri(buf);
  // the late part of a heavy runtime is named by the policy too
  const late = path.join(dir, lateName(name));
  const rest = fs.existsSync(late) ? fs.readFileSync(late) : null;
  if (rest && !buf.includes(sri(rest))) bad.push('the late file is not '
    + 'the one the runtime asks for');
  const csp = /http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i
    .exec(html)?.[1];
  if (!csp) bad.push('no Content-Security-Policy meta');
  else if (ids(csp).join() !== [want, ...(rest ? [sri(rest)] : [])].join()) {
    bad.push('the CSP hash is not the hash of the runtime file (or of its '
      + 'late part)');
  }
  if (csp?.includes(WASM_SRC) && !new RegExp(`data-mf-block\\s*=\\s*["']${
    WASM_BLOCK}["']`).test(html)) bad.push(`${WASM_SRC} is allowed only `
    + `on a page that places ${WASM_BLOCK}`);
  if (mine && !mine[1].includes(`integrity="${want}"`)) bad.push(
    'the script tag carries no matching integrity');
  if (/<script[^>]*src="https?:/i.test(html)) bad.push('an external script');
  const gz = zlib.gzipSync(buf).length
    + (rest ? zlib.gzipSync(rest).length : 0);
  if (gz > lim.runtime) bad.push(`the runtime is ${gz} gzip bytes; the `
    + `budget is ${lim.runtime}`);
  return bad;
}


const hintOf = (d) => PICTURE_HOST.includes(d.id) ? ' the mount holds '
  + '<img src=(a file of the order) alt=...>: that is its picture'
  : HINTS[d.id] ? ` ${HINTS[d.id]}` : '';

/** The blocks a page may place: those with an adapter (or a build-time
 * bake) that no owner ban refuses. The website pool's block segment
 * (R4) is built from this list, so the maker, the reviewer and the
 * judge read one list. */
export function placeable(cat = catalogue()) {
  // a block the owner's UI bans would refuse on the page (the aurora
  // shaders: 4se-C09) is not offered, so no round is lost to it
  const allowed = (d) => !scanText('index.html', `<div data-mf-block="${
    d.id}" data-x='${JSON.stringify(d.props)}'>`).length;
  return [...cat.values()].filter((d) => (ADAPTERS[d.id] || BAKES[d.id])
    && !UNPLACEABLE[d.id] && !DRAWN_BLOCKS[d.id] && allowed(d));
}

/** One block's line of the list: id, what it does, props, its hint
 * and what its fallback holds. */
export const blockLine = (d) => `- ${d.id}: ${d.what.join(' ')} props: ${
  propsText(d)}${hintOf(d)}${NOTES[d.id] ? ` FALLBACK: ${NOTES[d.id]}` : ''}`;

export { PROP_SETS };

/** The block list as plain lines (name:type=default props). */
export function summaryOf(cat = catalogue()) {
  return placeable(cat).map(blockLine).join('\n');
}

/** The order's files for blocks, as the end of the task. The block
 * list is not here: it reaches the maker, the reviewer and the judge
 * once, through the door (the website pool's rules segment, R4, 4vc). */
export function fileNotes(files = []) {
  const own = files.length ? `Files of this order (the only files a `
    + `prop may name): ${listOf(files)}` : 'This order holds no '
    + 'files for blocks: place only blocks that need none.';
  return `\n\n[DATA ${own}\n(the blocks you may place are in your `
    + 'system text, "Web page build")]';
}

/** The files, a folder of many written once (a film's segments). */
function listOf(files) {
  const by = new Map();
  for (const f of files) {
    const d = path.dirname(f);
    by.set(d, [...(by.get(d) ?? []), path.basename(f)]);
  }
  return [...by].map(([d, names]) => names.length > 6
    ? `${d}/ (a folder of ${names.length} files, among them ${names.filter(
      (n) => !/\.(ts|m4s|mp4)$/.test(n) || /^(master|poster)/.test(n))
      .slice(0, 5).join(', ')})` : names.map((n) => `${d}/${n}`).join(', '))
    .join(', ');
}
