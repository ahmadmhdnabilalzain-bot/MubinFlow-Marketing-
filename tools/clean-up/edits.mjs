// The new text of every staying file that names something that goes.
import path from 'node:path';
import { JS, TEST } from '../unused/tree.mjs';
import { testish } from './refs.mjs';
import { dropRows, dropTableRows } from './rows.mjs';
import { tidyJson } from './cut.mjs';
import { pruneTest, pruneExports } from './prune.mjs';

const P = path.posix;
const PACK = /(^|\/)package\.json$/;

function packageJson(ctx, f, text) {
  const dir = P.dirname(f);
  const names = (s) => ctx.points(f, s) || s.split(/\s+/).some((w) =>
    ctx.gone.has(P.join(dir, w.replace(/^\.\//, ''))));
  const out = dropRows('row.json', text, names);
  const lost = ctx.packageNames;
  const kept = out.text.split('\n').filter((l) => !lost.some((n) =>
    l.trim().startsWith(`"${n}":`)));
  const joined = kept.join('\n');
  return { text: joined === text ? text : tidyJson(joined),
    unhandled: out.unhandled };
}

// build matrices and image copy lines name a package folder
function workflow(ctx, text) {
  let out = text;
  for (const dir of ctx.packages) {
    const name = dir.split('/')[1];
    out = out.split('\n').filter((l) => !(l.startsWith('COPY ')
      && l.includes(`${dir}/`))).join('\n')
      .replace(/\[[^\]]*\]/g, (list) => list
        .replace(new RegExp(`(?<=[\\[\\s])${name}(,\\s*|(?=\\]))`), '')
        .replace(', ]', ']'));
  }
  return { text: out, unhandled: [] };
}

function test(ctx, f, text) {
  const gone = (spec, name) => ctx.reach(f, spec, name)
    .some((t) => ctx.gone.has(t)) || ctx.points(f, spec);
  const rows = dropRows(f, text, (s) => ctx.points(f, s)
    && !ctx.reach(f, s).length, true);
  const out = pruneTest(f, rows.text, gone);
  return { ...out, unhandled: [] };
}

export function editOf(ctx, f, text) {
  if (PACK.test(f)) return packageJson(ctx, f, text);
  if (/\.ya?ml$|Dockerfile$/.test(f)) return workflow(ctx, text);
  if (/^docs\/standards\/.*\.md$/.test(f)) {
    return dropTableRows(text, [...ctx.gone]);
  }
  if (/^(org|tools\/lib)\/.*\.json$/.test(f) || ctx.rowFiles.has(f)
    || /^tests\/journeys\/times\.json$|\/alone\.json$/.test(f)) {
    return dropRows(f, text, (s) => ctx.points(f, s));
  }
  if (!JS.test(f)) return null;
  if (testish(f)) {
    const out = test(ctx, f, text);
    return { ...out, empty: TEST.test(f) && out.changed && !out.cases };
  }
  const out = pruneExports(f, text,
    (spec) => ctx.reach(f, spec).some((t) => ctx.gone.has(t)));
  return { text: out.text, unhandled: [] };
}
