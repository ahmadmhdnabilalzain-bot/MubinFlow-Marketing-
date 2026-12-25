#!/usr/bin/env node
// Four checks a print buyer makes before a quote, in millimetres.
//   fit   <sheetW> <sheetH> <itemW> <itemH> [--bleed 3] [--gutter 0]
//         [--margin 5] [--qty 1000] [--spoil 30]
//   spine <pages> <leafMicrons> [--cover 0]
//   tac   <c> <m> <y> <k> [--limit 300]
//   grain <long|short> <long|short> [--rotated]
//   stitch <pages>
// grain: the sheet's grain, then the edge the fold line runs along.
import { pathToFileURL } from 'node:url';

const num = (v, name) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`bad ${name}: ${v}`);
  return n;
};

// Items that fit along one side: n trims, n-1 gaps, bleed at both ends.
function along(side, item, bleed, gap) {
  const room = side - 2 * bleed + gap;
  return Math.max(0, Math.floor(room / (item + gap)));
}

export function fit(sheet, item, opt = {}) {
  const { bleed = 0, gutter = 0, margin = 0 } = opt;
  const gap = Math.max(gutter, 2 * bleed);
  const W = sheet[0] - 2 * margin;
  const H = sheet[1] - 2 * margin;
  if (W <= 0 || H <= 0) throw new Error('margin leaves no sheet');
  const tries = [false, true].map((rot) => {
    const [iw, ih] = rot ? [item[1], item[0]] : item;
    const across = along(W, iw, bleed, gap);
    const down = along(H, ih, bleed, gap);
    return { rotated: rot, across, down, count: across * down };
  });
  const best = tries.reduce((a, b) => (b.count > a.count ? b : a));
  const used = best.count * item[0] * item[1];
  const out = { ...best, gap, utilisation: used / (sheet[0] * sheet[1]) };
  if (opt.qty !== undefined) {
    if (best.count === 0) throw new Error('item does not fit the sheet');
    out.sheets = Math.ceil(opt.qty / best.count) + (opt.spoil || 0);
    out.overs = out.sheets * best.count - opt.qty;
  }
  return out;
}

// Perfect-bound spine from the caliper of ONE LEAF (two pages), in microns.
export function spine(pages, leafUm, coverMm = 0) {
  if (!Number.isInteger(pages) || pages < 2 || pages % 2) {
    throw new Error('pages must be an even number, 2 or more');
  }
  const mm = (pages / 2) * (leafUm / 1000) + coverMm;
  return {
    spineMm: Math.round(mm * 100) / 100,
    stitchable: pages % 4 === 0 && pages <= 64,
    textOnSpine: mm >= 5, // under 5 mm only if the printer agrees
  };
}

export function tac(c, m, y, k, limit = 300) {
  const total = c + m + y + k;
  return { total, over: total > limit, excess: Math.max(0, total - limit) };
}

// A fold is clean when its line runs parallel to the grain.
export function grain(sheetGrain, foldEdge, rotated = false) {
  const ok = (v) => v === 'long' || v === 'short';
  if (!ok(sheetGrain) || !ok(foldEdge)) throw new Error('long or short');
  const flip = (e) => (e === 'long' ? 'short' : 'long');
  const onSheet = rotated ? flip(foldEdge) : foldEdge;
  return { parallel: onSheet === sheetGrain, foldOnSheet: onSheet };
}

// Saddle-stitch imposition: which pages share each side of each sheet,
// outermost sheet first. Pages round up to a multiple of 4.
export function stitch(pages) {
  if (!Number.isInteger(pages) || pages < 1) throw new Error('pages');
  const total = Math.ceil(pages / 4) * 4;
  const sheets = [];
  for (let s = 0; s < total / 4; s++) {
    sheets.push({
      sheet: s + 1,
      front: [total - 2 * s, 2 * s + 1],
      back: [2 * s + 2, total - 2 * s - 1],
    });
  }
  return { total, blank: total - pages, sheets };
}

function flags(args) {
  const o = {};
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) { rest.push(args[i]); continue; }
    const key = args[i].slice(2);
    const next = args[i + 1];
    if (next === undefined || next.startsWith('--')) o[key] = true;
    else { o[key] = next; i++; }
  }
  return { o, rest };
}

export function run(argv) {
  const [cmd, ...args] = argv;
  const { o, rest } = flags(args);
  const n = (i, name) => num(rest[i], name);
  if (cmd === 'fit') {
    const opt = { bleed: num(o.bleed ?? 0, 'bleed'),
      gutter: num(o.gutter ?? 0, 'gutter'),
      margin: num(o.margin ?? 0, 'margin') };
    if (o.qty) opt.qty = num(o.qty, 'qty');
    if (o.spoil) opt.spoil = num(o.spoil, 'spoil');
    return fit([n(0, 'sheetW'), n(1, 'sheetH')], [n(2, 'itemW'),
      n(3, 'itemH')], opt);
  }
  if (cmd === 'spine') {
    return spine(n(0, 'pages'), n(1, 'leaf'), num(o.cover ?? 0, 'cover'));
  }
  if (cmd === 'tac') {
    return tac(n(0, 'c'), n(1, 'm'), n(2, 'y'), n(3, 'k'),
      num(o.limit ?? 300, 'limit'));
  }
  if (cmd === 'stitch') return stitch(n(0, 'pages'));
  if (cmd === 'grain') return grain(rest[0], rest[1], Boolean(o.rotated));
  throw new Error('commands: fit, spine, tac, grain, stitch');
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
