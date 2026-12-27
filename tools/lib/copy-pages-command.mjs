// `copy-pages <order> --pages "A,B" --preflight|--paid --job-number <n>`:
// the order's copy step for some pages first, in turn, English only. It
// waits for the same signed concept as the whole step, and its answers are
// kept where that step looks, so no page is paid for twice.
import fs from 'node:fs';
import path from 'node:path';
import { keptJson } from './needed-file.mjs';
import { factsOf, factsProblems } from './site-facts.mjs';
import { copyFacts, writePage } from './site-copy-doc.mjs';
import { editFiled } from './copy-edits.mjs';
import { reviewNamed } from './copy-review-command.mjs';
import { seatContext } from './make-site-docs.mjs';
import { dirOf } from './make-util.mjs';
import { writeAtomic } from './atomic-write.mjs';

const USAGE = 'copy-pages <order> --pages "A,B" [--review] '
  + '--preflight|--paid --job-number <n> [--asks file], or copy-pages '
  + '<order> '
  + '--apply-edits';

/** Why the pages may not be written yet; [] when they may. */
export function pageProblems(order, facts, names) {
  if (!(order.signed ?? []).includes('website-concept')) {
    return ['copy-pages: the concept is not signed off yet'];
  }
  const bad = factsProblems(facts);
  const unknown = names.filter((n) => !facts.pages.includes(n));
  if (!names.length) bad.push('copy-pages: --pages names no page');
  if (unknown.length) {
    bad.push(`copy-pages: no such page: ${unknown.join(', ')}; the order's `
      + `pages are ${facts.pages.join(', ')}`);
  }
  return bad;
}

/** The named pages, one after another; each is filed as it is written,
 * and the pages not named stay as filed. */
export async function writeInTurn(names, one, file) {
  const done = [];
  // docs/ lies in the order's folder, where the row is filed
  const kept = keptJson(file, 'filed copy pages',
    { dir: path.dirname(path.dirname(file)) })?.pages ?? [];
  for (const name of names) {
    const page = await one(name);
    done.push(page);
    const i = kept.findIndex((p) => p.name === page.name);
    if (i < 0) kept.push(page); else kept[i] = page;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify({ pages: kept }, null, 2)}\n`);
  }
  return done;
}

/** The order's recorded text edits, put into the filed pages. */
function applyEdits(orderFile, order, write) {
  const file = path.join(dirOf(orderFile), 'docs', 'website-copy-pages.json');
  const { pages } = JSON.parse(fs.readFileSync(file, 'utf8'));
  writeAtomic(file, `${JSON.stringify(
    { pages: editFiled(pages, order.textEdits) }, null, 2)}\n`);
  const day = new Date().toISOString().slice(0, 10);
  write(orderFile, { ...order, textEdits: (order.textEdits ?? [])
    .map((e) => ({ applied: day, ...e })) });
  console.log(`EDITED ${(order.textEdits ?? []).length} recorded edits`);
}

/** What a reviewer asked, by page: "## <page>" sections, or, for one
 * page named, the whole text. */
export function asksByPage(text, names) {
  const parts = String(text).split(/^## +/m);
  if (parts.length === 1) {
    if (names.length !== 1) {
      throw new Error('copy-pages: --asks for several pages needs a "## " '
        + 'heading per page');
    }
    return { [names[0]]: text.trim() };
  }
  const by = Object.fromEntries(parts.slice(1).map((s) => {
    const [head, ...rest] = s.split('\n');
    return [head.trim(), rest.join('\n').trim()];
  }));
  const lack = names.filter((n) => !by[n]);
  if (lack.length) throw new Error(`copy-pages: no asks for ${lack}`);
  return by;
}

export async function copyPagesCommand(orderFile, opts, io) {
  const refuse = (why) => { console.log(why); process.exitCode = 1; };
  const paid = opts.paid === true;
  if (opts['apply-edits']) {
    return applyEdits(orderFile, io.read(orderFile), io.write);
  }
  if (!paid && !opts.preflight) return refuse(USAGE);
  if (paid && !opts['job-number']) {
    return refuse('REFUSED: a paid run needs --job-number (its spend line)');
  }
  const order = io.read(orderFile);
  const names = String(opts.pages ?? '').split(',').map((n) => n.trim())
    .filter(Boolean);
  const facts = factsOf(order);
  const bad = pageProblems(order, facts, names);
  if (bad.length) return refuse(`REFUSED ${bad.join('; ')}`);
  if (!paid) {
    return console.log(`READY copy-pages: ${names.join(', ')} (English)`);
  }
  const ctx = { ...seatContext(order, { job: opts['job-number'] },
    { file: orderFile, jobsRoot: process.env.MF_JOBS_ROOT }),
  gateRecords: new Set() };
  const { f } = await copyFacts(ctx, order, facts);
  const out = path.join(dirOf(orderFile), 'docs', 'website-copy-pages.json');
  if (opts.review) {
    const scores = await reviewNamed({ ctx, f, order, orderFile, names });
    return console.log(`REVIEWED ${JSON.stringify(scores)}`);
  }
  const asks = opts.asks
    ? asksByPage(fs.readFileSync(opts.asks, 'utf8'), names) : {};
  ctx.run = names;
  await writeInTurn(names, (n) => writePage(ctx, f, n, true, asks[n]),
    out);
  console.log(`WRITTEN ${names.length} pages: ${out}`);
}
