// One of three, inside the website order (LEDGER 5bb). The design step
// records which of live 3D, film or 3D made in advance the site carries,
// why, and the reference sites it follows. The build step writes
// rich-media.json from that record and the order's own make records, so
// "made for this order" is proven by the record that made the file (its
// spend), never claimed on the page. A design with none of the three, or
// a build that differs from it, is refused.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const KINDS = ['live-3d', 'film', 'made-3d'];
export const PLAN_FILE = 'rich-media.json';
const FILM = /\.(mp4|webm|mov)$/i;
const STILL = /\.(webp|avif|jpe?g|png)$/i;
const LIVE = /getContext\(\s*['"](webgl2?|experimental-webgl)|WebGLRenderer/;
const list = (v) => (Array.isArray(v) ? v : []);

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

/** The made films a build is given to place. */
/** Every file the motion step made: the films and their still. */
export const motionFiles = (order) => [...madeMedia(order).values()]
  .filter((m) => m.rec.artifact === 'website-motion').map((m) => m.file);

/** The page each route's media stands on, once: the design's `page`. */
function pageProblems(dir, all, routes, choice) {
  const pages = all.filter((f) => /\.html?$/i.test(f)).map((f) => ({
    name: path.relative(dir, f).split(path.sep).join('/'),
    text: fs.readFileSync(f, 'utf8') }));
  return routes.filter((r) => r.kind !== 'live-3d' && r.files?.length)
    .flatMap((r) => {
    const page = choice.routes.find((x) => x.kind === r.kind).page
      ?? 'index.html';
    const holds = pages.filter((p) => r.files.some((f) =>
      p.text.includes(path.posix.basename(f)))).map((p) => p.name);
    const others = holds.filter((n) => n !== page);
    if (others.length) {
      return [`website-build: ${r.kind} media stands on ${others.join(', ')}; `
        + `it stands once, on only ${page}`];
    }
    return pages.some((p) => p.name === page) && !holds.length
      ? [`website-build: ${page} does not show the ${r.kind} media`] : [];
  });
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name))
    : [path.join(dir, e.name)]));

const origin = (rec) => `${rec.artifact} record of this order`
  + (rec.renderedFrom ? `, rendered from ${rec.renderedFrom}` : '')
  + (typeof rec.costUsd === 'number' ? `, spend ${rec.costUsd} USD` : '');

/** The route's made files that stand in the build. A made-3d file must
 * come from a record that names the model it was rendered from. */
function filesOf(kind, dir, built, made) {
  return built.flatMap((f) => {
    const m = made.get(f.sha);
    if (!m) return [];
    const fits = kind === 'film' ? FILM.test(f.path)
      : Boolean(m.rec.renderedFrom);
    return fits ? [{ file: path.relative(dir, f.path).split(path.sep)
      .join('/'), from: origin(m.rec) }] : [];
  });
}

/** What the built folder's plan must say, and why the build differs from
 * the design. { plan, problems } */
export function planFromRecords(order, dir) {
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
  const problems = [];
  const routes = choice.routes.map(({ kind, why }) => {
    if (kind === 'live-3d') {
      if (!all.some((f) => /\.(m?js|html)$/i.test(f)
        && LIVE.test(fs.readFileSync(f, 'utf8')))) {
        problems.push('website-build: the design says live-3d and the build '
          + 'holds no WebGL scene');
      }
      return { kind, why };
    }
    const found = filesOf(kind, dir, built, made);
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
  problems.push(...pageProblems(dir, all, routes, choice));
  return { plan: { routes, references: choice.references }, problems };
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
