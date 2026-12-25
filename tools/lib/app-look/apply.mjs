// Step 9: the owner's yes, then the chosen stylesheets written into the
// app, each file's hash recorded on the order and in the app's list of
// visuals; and the former look put back on demand.
import fs from 'node:fs';
import path from 'node:path';
import { PARTS, partFile, lookShas } from './build.mjs';
import { ROOT } from './capture.mjs';
import { wrapCss } from './css.mjs';
import { dirOf, fileRecord, lastOf, load, save, shaFile, stepOf }
  from './order.mjs';

const GLOBALS = 'apps/web/src/app/globals.css';
const LIST = 'org/app-visuals.json';
const STYLES = 'apps/web/src/styles/app-look';

/** The owner's yes is to exactly the stylesheets he was shown. */
export function sayYes(file, words) {
  return fileRecord(file, { artifact: 'app-yes', role: 'owner',
    kind: 'approval', words, sha256s: lookShas(file) });
}

export function applyProblems(file, root) {
  const order = load(file);
  const out = [];
  const pick = lastOf(order, 'app-pick');
  const yes = lastOf(order, 'app-yes');
  if (!pick || pick.role !== 'owner') out.push('no recorded pick of his');
  if (!yes || yes.role !== 'owner') out.push('no recorded yes of his to the '
    + 'finished screens');
  if (yes && String(yes.sha256s) !== String(lookShas(file))) {
    out.push('a stylesheet changed after his yes');
  }
  if (order.records.some((r) => r.scripted)
    && path.resolve(root) === path.resolve(ROOT)) {
    out.push('scripted seats made this order: it may only be applied to a '
      + 'copy (--root)');
  }
  if (stepOf(order) !== 'app-apply') out.push(`the order stands at ${
    stepOf(order)}`);
  return out;
}

const withImports = (css, names) => {
  const lines = css.split('\n').filter((l) => !l.includes('/app-look/'));
  const at = lines.findLastIndex((l) => l.startsWith('@import')) + 1;
  lines.splice(at, 0, ...names.map((n) => `@import "../styles/app-look/${
    n}";`));
  return lines.join('\n');
};

/** Keeps what was there, beside the order. */
function keepFormer(file, root) {
  const former = path.join(dirOf(file), 'former');
  fs.mkdirSync(former, { recursive: true });
  fs.copyFileSync(path.join(root, GLOBALS), path.join(former, 'globals.css'));
  fs.copyFileSync(path.join(root, LIST), path.join(former,
    'app-visuals.json'));
}

export function apply(file, root = ROOT) {
  const bad = applyProblems(file, root);
  if (bad.length) throw new Error(`refused: ${bad.join('; ')}`);
  keepFormer(file, root);
  fs.mkdirSync(path.join(root, STYLES), { recursive: true });
  const written = PARTS.map((p) => partFile(file, p))
    .filter((f) => fs.existsSync(f)).map((f) => {
      const to = `${STYLES}/${path.basename(f)}`;
      fs.writeFileSync(path.join(root, to), wrapCss(fs.readFileSync(f,
        'utf8')));
      return to;
    });
  const globals = path.join(root, GLOBALS);
  fs.writeFileSync(globals, withImports(fs.readFileSync(globals, 'utf8'),
    written.map((f) => path.basename(f))));
  const files = [...written, GLOBALS].map((f) => ({ file: f,
    sha256: shaFile(path.join(root, f)) }));
  fileRecord(file, { artifact: 'app-apply', role: 'code', kind: 'apply',
    files: files.map((f) => f.file), applied: files });
  const list = JSON.parse(fs.readFileSync(path.join(root, LIST), 'utf8'));
  const orderAt = path.relative(root, path.resolve(file)).startsWith('..')
    ? path.resolve(file) : path.relative(root, path.resolve(file));
  for (const f of files) {
    list.files[f.file] = { sha256: f.sha256, order: orderAt };
  }
  fs.writeFileSync(path.join(root, LIST), `${JSON.stringify(list, null, 1)}\n`);
  return files;
}

/** Puts the former look back; the order stands at app-apply again. */
export function restore(file, root = ROOT) {
  const order = load(file);
  const last = lastOf(order, 'app-apply');
  if (!last || !order.signed.includes('app-apply')) {
    throw new Error('refused: nothing is applied');
  }
  const former = path.join(dirOf(file), 'former');
  fs.copyFileSync(path.join(former, 'globals.css'), path.join(root, GLOBALS));
  fs.copyFileSync(path.join(former, 'app-visuals.json'),
    path.join(root, LIST));
  for (const f of last.files.filter((x) => x.startsWith(STYLES))) {
    fs.rmSync(path.join(root, f), { force: true });
  }
  order.signed = order.signed.filter((s) => s !== 'app-apply');
  order.records.push({ artifact: 'app-restore', role: 'code', done: true,
    talks: [],
    orderFileVersion: order.orderVersion, finished: new Date().toISOString() });
  save(file, order);
}
