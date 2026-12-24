// The built site carries the depth its concept declared (LEDGER 5bb):
// live 3D is a WebGL scene in its code, film a video file the pages
// show, 3D made in advance a picture or film an order's make record
// rendered from a model. The WebGL rule is that of w-site-rules'
// rich-media-record.mjs, which also proves a film was made for the order.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildOf } from './build-folder.mjs';
import { conceptOf } from './concept-of.mjs';
import { motionOf } from './order-wiring.mjs';

const FILM = /\.(mp4|webm|mov)$/i;
const CODE = /\.(m?js|html)$/i;
const LIVE = /getContext\(\s*['"](webgl2?|experimental-webgl)|WebGLRenderer/;
const list = (v) => (Array.isArray(v) ? v : []);
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name))
    : [path.join(dir, e.name)]));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f))
  .digest('hex');
const holds = (files, re) => files.some((f) => CODE.test(f)
  && re.test(fs.readFileSync(f, 'utf8')));

const rendered = (order, base) => new Set(list(order.records)
  .filter((r) => r.kind === 'make' && r.renderedFrom)
  .flatMap((r) => list(r.files)).map((f) => path.resolve(base, f))
  .filter((f) => fs.existsSync(f)).map(sha));

const MISSING = {
  'live-3d': (files) => !holds(files, LIVE) && 'no WebGL scene',
  film: (files) => !(files.some((f) => FILM.test(f))
    && holds(files, /<video|createElement\(\s*['"]video/)) && 'no film',
  'pre-made-3d': (files, order, base) => {
    const made = rendered(order, base);
    return !files.some((f) => made.has(sha(f)))
      && 'no picture or film rendered from a model';
  },
};

/** Why the newest build lacks the order's treatment (the one chosen, else
 * the concept's own); [] when it carries it, or when no concept or build
 * is filed yet. */
export function builtDepthProblems(order, orderFile) {
  const build = orderFile && buildOf(order, orderFile);
  if (!build) return [];
  const base = path.dirname(orderFile);
  // filed paths are from the working folder, not the order's (make-util)
  // the choice names advance 3D `made-3d`, a concept `pre-made-3d`
  const chosen = motionOf(order)?.replace(/^made-3d$/, 'pre-made-3d');
  const depth = chosen ?? conceptOf(order)?.depth;
  const missing = MISSING[depth]
    ?.(walk(path.resolve(base, build.dir)), order, base);
  return missing ? [`sector bar: the ${chosen ? 'order chose'
    : 'concept declares'} ${depth} and the build holds ${missing} (5bb)`] : [];
}
