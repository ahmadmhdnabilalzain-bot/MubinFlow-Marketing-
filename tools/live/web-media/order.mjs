// The files of a stand-in order and one page per media block (R2B-media
// live proof). The files are made here (tools/live/web-blocks/
// fixtures.mjs): models built from code, a still, two short clips and a
// film packed to HLS. Nothing is a client's file and nothing is paid for.
import fs from 'node:fs';
import path from 'node:path';
import { buildFixtures } from '../web-blocks/fixtures.mjs';

const MOVE = { 'models/box.glb': 'box.glb', 'models/clip.glb': 'clip.glb',
  'models/explode.glb': 'explode.glb', 'models/phone.glb': 'phone.glb',
  'models/shatter.glb': 'shatter.glb', 'media/poster.svg': 'poster.svg',
  'media/loop.mp4': 'loop.mp4', 'media/loop.webm': 'loop.webm' };

/** Copies the made files into `dir`; returns { files, fx }. */
export async function putFiles(dir) {
  const fx = await buildFixtures();
  for (const [to, from] of Object.entries(MOVE)) {
    fs.mkdirSync(path.dirname(path.join(dir, to)), { recursive: true });
    fs.copyFileSync(path.join(fx.dir, from), path.join(dir, to));
  }
  fs.cpSync(path.join(fx.dir, 'film'), path.join(dir, 'media/film'),
    { recursive: true });
  const files = fs.readdirSync(dir, { recursive: true }).filter((f) =>
    fs.statSync(path.join(dir, f)).isFile());
  return { files, fx };
}

const IMG = '<img src="media/poster.svg" alt="Marsa Roasters, a bag of '
  + 'beans" width="480" height="320">';
const SAY = '<p>Marsa Roasters: a single-origin bag, roasted every '
  + 'Thursday and shipped fresh to Dubai.</p>';

/** id → [props, fallback]. */
export const BLOCKS = {
  'alpha-loop': [{ alt: 'A bag of Marsa beans', poster: 'media/poster.svg',
    webm: 'media/loop.webm', mov: '' }, IMG],
  'hls-film': [{ base: 'media/film/', master: 'master.m3u8',
    poster: 'poster.jpg' }, IMG],
  'explode-product': [{ glbUrl: 'models/explode.glb', mode: 'pass' }, SAY],
  'clip-scrub': [{ glbUrl: 'models/clip.glb', mode: 'pass' }, SAY],
  'shatter-shards': [{ glbUrl: 'models/shatter.glb', mode: 'pass' }, SAY],
  'screen-device': [{ glbUrl: 'models/phone.glb', screen: 'Screen',
    video: 'media/loop.mp4', videoPhone: 'media/loop.mp4',
    poster: 'media/poster.svg' }, IMG],
  'ktx2-model': [{ url: 'models/box.glb', fallbackUrl: 'models/box.glb' },
    SAY],
  'portal-scene': [{ mode: 'pass' }, SAY],
  'post-grade': [{ reflect: true, dof: true }, SAY],
  'atmos-hero': [{}, SAY],
  'strands-hair': [{}, SAY],
};

export const mountOf = (id) => {
  const [props, inner] = BLOCKS[id];
  return `<div data-mf-block="${id}" data-mf-props='${JSON.stringify(
    props)}' style="min-height:420px">${inner}</div>`;
};

export const pageOf = (ids) => '<!doctype html>\n<html lang="en" dir="ltr">'
  + '<head><meta charset="utf-8"><meta name="viewport" content="width='
  + 'device-width,initial-scale=1"><title>Marsa Roasters</title></head>'
  + `<body style="margin:0;background:#1f1a17;color:#f2e8dc"><h1>Marsa `
  + `Roasters</h1>\n${ids.map(mountOf).join('\n')}</body></html>`;
