// `visual-flow.mjs page-plan <order> --page "X" --facts a.md,b.json
// --screens-dir d --paid --job-number n` plans one page (the seats write,
// nothing is made); `page-yes <order> --page "X" --by name` records the
// yes; `page-make <order> --page "X" --paid --job-number n` makes only
// what was agreed. Files: docs/page-plan/<page>.json and .md.
import fs from 'node:fs';
import path from 'node:path';
import { agree, makeProblems } from './page-plan.mjs';
import { planPage, renderFile } from './page-plan-run.mjs';
import { liveSeats, liveMake, seatRows } from './page-plan-seats.mjs';
import { screensOfProduct } from './screen-choice-command.mjs';

const USAGE = 'page-plan <order> --page "X" --facts a,b --screens-dir d '
  + '--preflight|--paid --job-number n, then page-yes <order> --page "X" '
  + '--by name, then page-make <order> --page "X" --paid --job-number n';
const refuse = (why) => { console.log(why); process.exitCode = 1; };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const planFile = (orderFile, page) => path.join(path.dirname(
  path.resolve(orderFile)), 'docs', 'page-plan', `${slug(page)}.json`);

const save = (file, plan, rows) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(plan, null, 2)}\n`);
  fs.writeFileSync(file.replace(/json$/, 'md'), renderFile(plan, rows));
};
const load = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function factsOf(files) {
  return String(files).split(',').map((f) => {
    const text = fs.readFileSync(f.trim(), 'utf8');
    return `### ${f.trim()}\n${text}`;
  }).join('\n\n');
}

export async function pagePlanCommand(orderFile, opts, io) {
  const paid = opts.paid === true;
  if (!opts.page || !opts.facts || !opts['screens-dir']
    || (!paid && !opts.preflight) || (paid && !opts['job-number'])) {
    return refuse(USAGE);
  }
  const screens = screensOfProduct(opts['screens-dir'], opts.page);
  if (!screens.length) return refuse(`REFUSED: no screens for ${opts.page}`);
  const facts = factsOf(opts.facts);
  if (!paid) {
    return console.log(`READY page-plan: ${opts.page}, ${screens.length} `
      + `screens, ${facts.length} characters of facts`);
  }
  const order = io.read(orderFile);
  const seats = io.seats ?? liveSeats(order, opts['job-number']);
  const plan = await planPage({ page: opts.page, facts, screens, ...seats });
  const file = planFile(orderFile, opts.page);
  save(file, plan, seatRows(opts['job-number']));
  console.log(`PLANNED ${plan.items.length} pictures: ${file.replace(
    /json$/, 'md')}`);
}

export async function pageYesCommand(orderFile, opts) {
  if (!opts.page || !opts.by) return refuse(USAGE);
  const file = planFile(orderFile, opts.page);
  const plan = agree(load(file), opts.by);
  save(file, plan, seatRows(opts['job-number']));
  console.log(`YES recorded: ${opts.page} by ${opts.by}`);
}

export async function pageMakeCommand(orderFile, opts, io) {
  if (!opts.page || opts.paid !== true || !opts['job-number']) {
    return refuse(USAGE);
  }
  const plan = load(planFile(orderFile, opts.page));
  const bad = makeProblems(plan);
  if (bad.length) return refuse(`REFUSED ${bad.join('; ')}`);
  const make = io.make ?? liveMake(io.read(orderFile), opts['job-number'],
    path.join(path.dirname(path.resolve(orderFile)), 'pictures',
      `page-${slug(opts.page)}`));
  for (const item of plan.items.filter((x) => x.kind === 'generated')) {
    if (item.layers === 'layers') {
      console.log(`  ${item.id}: NOT MADE, layer splitting is not built`);
      continue;
    }
    console.log(`  ${item.id}: ${await make(item)}`);
  }
}
