// One of three, inside the website order (LEDGER 5bb). The design step
// records which of live 3D, film or 3D made in advance the site carries,
// why, and the reference sites it follows. The build step writes
// rich-media.json from that record and the order's own make records, so
// "made for this order" is proven by the record that made the file (its
// spend), never claimed on the page. A design with none of the three, or
// a build that differs from it, is refused.
import { modelProblems } from './motion-model.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { motionPlaced } from './motion-placed.mjs';
import { needsNone }
  from '../../packages/site-check/src/bar/rich-media.mjs';

export const KINDS = ['live-3d', 'film', 'made-3d'];
export const PLAN_FILE = 'rich-media.json';
const FILM = /\.(mp4|webm|mov)$/i;
const STILL = /\.(webp|avif|jpe?g|png)$/i;
const LIVE = /getContext\(\s*['"](webgl2?|experimental-webgl)|WebGLRenderer/;
const list = (v) => (Array.isArray(v) ? v : []);
const CODE = /\.(m?js|html)$/i;
const MODEL = /\.(glb|gltf)$/i;

/** Live 3D is a WebGL scene showing a real model: a glTF file of the
 * build that its pages or scripts name. A colour field drawn by a shader
 * is not one (5bb, 5bc). */
export function liveModel(files) {
  const code = files.filter((f) => CODE.test(f))
    .map((f) => fs.readFileSync(f, 'utf8'));
  return code.some((t) => LIVE.test(t)) && files.filter((f) => MODEL.test(f))
    .some((f) => code.some((t) => t.includes(path.basename(f))));
}

/** The further pages a design may name; the opening page always counts. */
function pageProblems(pages) {
  if (pages === undefined) return [];
  if (!Array.isArray(pages) || !pages.every((x) => /^[a-z0-9-]+$/.test(x))) {
    return ['website-design: "pages" is a list of page names (5bb)'];
  }
  return pages.filter(needsNone).map((x) => `website-design: the ${x} page `
    + 'needs none of the three: do not name it (5bb)');
}

/** Why a design's choice is refused; [] when it stands. */
export function richProblems(rich) {
  const routes = list(rich?.routes);
  if (!routes.length) {
    return ['website-design: it names none of live-3d, film or made-3d '
      + '(5bb)'];
  }
  const out = [];
  for (const r of routes) {
    if (!KINDS.includes(r?.kind)) out.push(`website-design: "${r?.kind}" is `
      + 'none of live-3d, film or made-3d');
    else if (!String(r.why ?? '').trim()) {
      out.push(`website-design: ${r.kind} says no why`);
    }
  }
  out.push(...pageProblems(rich.pages));
  const refs = list(rich.references);
  if (!refs.length || !refs.every((u) => /^https:\/\/\S+\.\S+/.test(u))) {
    out.push('website-design: name the reference sites it follows '
      + '(https addresses)');
  }
  return out;
}

/** The design's recorded choice: its latest make record. */
export const designRich = (order) => list(order?.records).findLast((r) =>
  r.artifact === 'website-design' && r.kind === 'make')?.richMedia;

const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f))
  .digest('hex');

/** The order's made media by content: every file a make record of the
 * order filed, except the builds and the design board. Record files are
 * relative to where the flow ran, as every record's are. */
export function madeMedia(order) {
  const out = new Map();
  for (const r of list(order?.records)) {
    if (r.kind !== 'make' || /^website-(build|design)$/.test(r.artifact)) {
      continue;
    }
    for (const f of list(r.files)) {
      const at = path.resolve(f);
      if ((FILM.test(f) || STILL.test(f)) && fs.existsSync(at)) {
        out.set(sha(at), { rec: r, file: at });
      }
    }
  }
  return out;
}

/** The latest motion record that holds a frame set on this machine. */
export const frameRecord = (order) => {
  const rec = list(order?.records).findLast((r) => r.kind === 'make'
    && r.artifact === 'website-motion');
  return rec?.frameSet && fs.existsSync(rec.frameSet.dir) ? rec : null;
};

/** What a build is given to place: the frame set's folder where the
 * motion step made one, else its films and their still. */
export function motionFiles(order) {
  const set = frameRecord(order)?.frameSet;
  if (set) return [set.dir, ...(set.still ? [set.still] : [])]
    .map((f) => path.resolve(f));
  return [...madeMedia(order).values()]
    .filter((m) => m.rec.artifact === 'website-motion').map((m) => m.file);
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name))
    : [path.join(dir, e.name)]));

/** One hash of every file of a folder, by name and content. */
export const folderDigest = (dir) => crypto.createHash('sha256')
  .update(walk(dir).map((f) => `${path.relative(dir, f).split(path.sep)
    .join('/')} ${sha(f)}`).sort().join('\n')).digest('hex');

/** The record's frame set as it stands in the build: its first still,
 * the file every visitor's page loads. */
function framesIn(dir, all, rec) {
  if (!rec) return [];
  return all.filter((f) => path.basename(f) === 'set.json'
    && folderDigest(path.dirname(f)) === rec.frameSet.digest)
    .map((f) => ({ file: path.relative(dir, path.join(path.dirname(f),
      'still/desk-0.webp')).split(path.sep).join('/'), from: origin(rec) }));
}

const origin = (rec) => `${rec.artifact} record of this order`
  + (rec.renderedFrom ? `, rendered from ${rec.renderedFrom}` : '')
  + (typeof rec.costUsd === 'number' ? `, spend ${rec.costUsd} USD` : '');

/** The route's made files that stand in the build. A made-3d file must
 * come from a record that names the model it was rendered from. */
function filesOf(kind, dir, built, made) {
  return built.flatMap((f) => {
    const m = made.get(f.sha);
    if (!m) return [];
    // a render from a model counts as made 3D, never as a film
    const fits = kind === 'film'
      ? FILM.test(f.path) && !m.rec.renderedFrom
      : Boolean(m.rec.renderedFrom);
    return fits ? [{ file: path.relative(dir, f.path).split(path.sep)
      .join('/'), from: origin(m.rec) }] : [];
  });
}

/** A made-3d render stands only on models that carry their record. */
function sceneProblems(made, root) {
  const scenes = [...made.values()].flatMap((m) => m.rec.renderedFrom ?? []);
  return [...new Set(scenes)].flatMap((f) => {
    if (!fs.existsSync(f)) return [`website-build: the scene ${f} is gone`];
    const { objects = [] } = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!objects.length) return [`website-build: ${f} names no model`];
    return objects.flatMap((o) => modelProblems(o.model ?? '', root)
      .map((p) => `website-build: ${p}`));
  });
}

/** The latest motion step's three files, as placed in the build. */
function placedProblems(order, all, built) {
  const rec = list(order?.records).findLast((r) => r.kind === 'make'
    && r.artifact === 'website-motion');
  // the maker files three: desktop film, phone film, still
  if (list(rec?.files).length !== 3) return [];
  const files = list(rec.files).map((f) => ({ name: path.basename(f),
    sha: fs.existsSync(f) ? sha(f) : null }));
  return motionPlaced(all, files, new Set(built.map((x) => x.sha)));
}

/** What the built folder's plan must say, and why the build differs from
 * the design. { plan, problems } */
export function planFromRecords(order, dir, root) {
  const choice = designRich(order);
  const bad = richProblems(choice);
  if (bad.length) return { problems: bad };
  const chosen = order.motion?.motion;
  if (KINDS.includes(chosen)
    && !choice.routes.some((r) => r.kind === chosen)) {
    return { problems: [`website-build: the client chose ${chosen} and the `
      + 'design does not name it'] };
  }
  const made = madeMedia(order);
  const all = walk(dir);
  const built = all.filter((f) => FILM.test(f) || STILL.test(f))
    .map((f) => ({ path: f, sha: sha(f) }));
  const problems = sceneProblems(made, root);
  const routes = choice.routes.map(({ kind, why }) => {
    if (kind === 'live-3d') {
      if (!liveModel(all)) {
        problems.push('website-build: the design says live-3d and the build '
          + 'holds no WebGL scene of a real model');
      }
      return { kind, why };
    }
    const found = [...filesOf(kind, dir, built, made),
      ...(kind === 'made-3d' ? framesIn(dir, all, frameRecord(order)) : [])];
    if (!found.length) {
      problems.push(`website-build: the design says ${kind} and no ${kind} `
        + 'file made for this order is in the build');
    }
    return { kind, why, from: [...new Set(found.map((x) => x.from))]
      .join('; '), files: found.map((x) => x.file) };
  });
  const film = choice.routes.some((r) => r.kind !== 'live-3d');
  for (const f of built.filter((x) => FILM.test(x.path))) {
    const name = path.relative(dir, f.path);
    if (!made.has(f.sha)) {
      problems.push(`website-build: ${name} is a film no record of this `
        + 'order made');
    } else if (!film) {
      problems.push(`website-build: ${name} is a film and the design names `
        + 'none');
    }
  }
  if (!frameRecord(order)) {
    problems.push(...placedProblems(order, all, built));
  }
  const pages = list(choice.pages);
  for (const key of pages) {
    if (!all.some((f) => path.basename(f) === `${key}.html`)) {
      problems.push(`website-build: the design names the page ${key} and the `
        + 'build holds none');
    }
  }
  return { plan: { routes, ...(pages.length ? { pages } : {}),
    references: choice.references }, problems };
}

const text = (plan) => `${JSON.stringify(plan, null, 1)}\n`;

/** The build step writes the plan; problems refuse the step. */
export function writePlan(order, dir) {
  const { plan, problems } = planFromRecords(order, dir);
  if (!problems.length) fs.writeFileSync(path.join(dir, PLAN_FILE),
    text(plan));
  return problems;
}

/** The flow's gate on a build record: the folder's plan is the one the
 * records give. */
export function buildPlanProblems(order, dir) {
  if (!fs.existsSync(dir)) return [];
  const { plan, problems } = planFromRecords(order, dir);
  if (problems.length) return problems;
  const at = path.join(dir, PLAN_FILE);
  return fs.existsSync(at) && fs.readFileSync(at, 'utf8') === text(plan)
    ? [] : [`website-build: ${PLAN_FILE} is not what the order's records `
      + 'give'];
}
