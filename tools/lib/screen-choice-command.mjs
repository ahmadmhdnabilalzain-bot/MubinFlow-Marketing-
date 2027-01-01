// `visual-flow.mjs screen-choice <order.json> --screens-dir <d>
// --preflight | --paid --job-number <n>`: the creative director chooses
// each product's view from every screen on file, and a second agent says
// what the product does from the picture alone. Filed beside the order
// as docs/screen-choice.json; no paid picture of a suite goes without it.
// The door adds the signed brief to every call of an order, the reader's
// too: the reader is told to go by the picture alone.
import { atHome } from './talk-home.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { choiceProblems, chooseViews, SEATS } from './screen-choice.mjs';
import { talkProblems } from './talks.mjs';
import { withUsage } from './usage.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { writeAtomic } from './atomic-write.mjs';

const USAGE = 'usage: node tools/visual-flow.mjs screen-choice <order.json> '
  + '--screens-dir <d> --preflight | --paid --job-number <n>';
const SYSTEM = 'You work at a UAE agency. Answer JSON only.';
const VARIANT = /-(ar|dark|phone)(?=[-.])/;
const recordFile = (orderFile) => path.join(path.dirname(path.resolve(
  orderFile)), 'docs', 'screen-choice.json');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

export const choiceOf = (orderFile) => (fs.existsSync(recordFile(orderFile))
  ? json(recordFile(orderFile)) : undefined);

/** Why a suite's picture may not be paid for; one product needs none. */
export const gateProblems = (choice, products) => (products.length < 2 ? []
  : choiceProblems(choice?.products, products).map((p) => `${p} (run `
    + 'screen-choice)'));

/** Every desktop, English, light screen of one product, each with its
 * phone file (or itself). The folder is the name after the dash. */
export function screensOfProduct(dir, name) {
  const slug = name.split(' - ').at(-1).trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const at = path.join(dir, slug);
  if (!fs.existsSync(at)) return [];
  const all = fs.readdirSync(at).filter((f) => /\.(png|webp|jpe?g)$/.test(f));
  return all.filter((f) => !VARIANT.test(f)).sort().map((f) => {
    const [id, ext] = [f.slice(0, f.lastIndexOf('.')),
      f.slice(f.lastIndexOf('.') + 1)];
    const phone = `${id}-phone.${ext}`;
    return { id, ext, file: path.join(at, f),
      narrow: path.join(at, all.includes(phone) ? phone : f) };
  });
}

/** What the order's signed brief says a product is. */
function doesOf(order, name) {
  const rec = order.records.find((r) => r.artifact === 'client-brief');
  const stock = json(rec.files[0]).body.offerAndSalesProcess.heroStock;
  const it = stock.find((x) => String(x.product).includes(name)) ?? {};
  return `is described in the signed brief as ${JSON.stringify(it)}`;
}

const askOn = (order, job) => ({ seat, task, files, role: by, system }) => {
  // a talk's call names its own seat and instructions
  const role = by ?? SEATS[seat];
  const { models } = json(new URL('../../org/runtime.json', import.meta.url));
  return withUsage({ job, step: 'screen-choice', service: 'website', role,
    root: process.env.MF_JOBS_ROOT, spend: order.spend }, () => claudeAsk({
    channel: 'screen-choice', model: models[role],
    system: system ?? SYSTEM, task, files,
    step: seat === 'check' ? 'review' : 'screen-choice',
    actions: ['website-guide', 'app-screen'], actionText: SYSTEM }));
};

const hashOfScreens = (screens) => crypto.createHash('sha256')
  .update(screens.map((s) => `${s.id}:${sha(s.file)}`).join()).digest('hex')
  .slice(0, 16);

const rel = (f) => path.relative(process.cwd(), path.resolve(f));
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f))
  .digest('hex');

export async function screenChoiceCommand(orderFile, opts, io) {
  const refuse = (why) => { console.log(why); process.exitCode = 1; };
  const paid = opts.paid === true;
  if (!opts['screens-dir'] || (!opts.preflight && !paid)) return refuse(USAGE);
  if (paid && !opts['job-number']) return refuse('REFUSED: needs --job-number');
  const order = io.read(orderFile);
  const products = (suiteRecordOf(order)?.live ?? []).map((name) => ({ name,
    screens: screensOfProduct(opts['screens-dir'], name) }));
  const none = products.filter((p) => !p.screens.length).map((p) => p.name);
  if (!products.length || none.length) {
    return refuse(`REFUSED: no screens on file for ${none.join(', ')
      || 'any product'}`);
  }
  if (opts.preflight) {
    for (const p of products) console.log(`  ${p.name}: ${p.screens.length} `
      + `screens (${p.screens.map((s) => s.id).join(', ')})`);
    console.log(`ESTIMATE screen-choice: ${products.length * 4} calls, at `
      + `worst ${products.length * 18}`);
    return undefined;
  }
  const seats = io.ask ?? askOn(order, opts['job-number']);
  const ask = (q) => seats({ channel: 'screen-choice', ...q });
  // a choice that stands, on unchanged files, is not bought again
  const had = (choiceOf(orderFile)?.products ?? []).filter((r) => r.files
    ?.length && !talkProblems(r.talks).length
    && r.files.every((f) => fs.existsSync(f.file)
      && sha(f.file) === f.sha256));
  const out = { at: new Date().toISOString(), products: [] };
  const save = (rows) => writeAtomic(recordFile(orderFile),
    `${JSON.stringify({ ...out, products: rows }, null, 2)}\n`);
  // a product a failed run left, on the same screens, goes on
  const before = choiceOf(orderFile)?.products ?? [];
  const others = (name) => before.filter((r) => r.product !== name
    && !out.products.some((o) => o.product === r.product));
  // one product at a time: the next reads what the first cached
  for (const p of products) {
    const kept = had.find((r) => r.product === p.name);
    if (kept) { out.products.push(kept); continue; }
    const on = hashOfScreens(p.screens);
    const left = before.find((r) => r.product === p.name && r.on === on);
    const held = { rounds: left?.rounds, talks: left?.talks ?? [],
      choosing: left?.choosing };
    atHome(held.talks, { file: recordFile(orderFile) });
    held.save = () => save([...out.products, ...others(p.name),
      { product: p.name, on, views: [], rounds: held.rounds,
        talks: held.talks, choosing: held.choosing }]);
    const got = await chooseViews({ name: p.name, does: doesOf(order, p.name),
      screens: p.screens.map((s) => ({ ...s,
        bytes: fs.readFileSync(s.file) })) }, { ask, held });
    const files = got.views.map((id) => p.screens.find((s) => s.id === id))
      .map((s) => ({ id: s.id, file: rel(s.file), narrow: rel(s.narrow),
        sha256: sha(s.file) }));
    out.products.push({ ...got, on, files });
    save([...out.products, ...had.filter((r) => !out.products
      .some((o) => o.product === r.product))]);
    console.log(`  ${p.name}: ${got.views.join(', ') || 'HELD'}`);
  }
  save(out.products);
  if (out.products.some((r) => !r.views.length)) process.exitCode = 1;
}
