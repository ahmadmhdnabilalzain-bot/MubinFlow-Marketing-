// A change that asks for another picture. The seat that takes the change
// names it from the closed list of the pictures the build really shows;
// code buys one remake of a picture we made and has on record, its own
// judge passes it, and only then the round builds. Anything else buys
// nothing and goes to the Account Manager.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildOf } from './build-folder.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { objectOf } from './strict-answer.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { intakePictures } from './client-pictures.mjs';
import { orderAsk } from './order-context.mjs';
import { approvedFor, heldWhy, reviewOf, signStep, versionOf }
  from './picture-judge.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { currentScope, judgingHeld } from './judging-hold.mjs';
import { unlisted } from './judged-runs.mjs';
import { makeLeft, remake, roundOf } from './picture-remake.mjs';
import { withUsage } from './usage.mjs';

const STEPS = ['website-concept-pictures', 'website-visuals',
  'website-design'];
const IMG = /<img\b[^>]*>/gi;
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`,
  'i'))?.[1] ?? '';
// what a page or a record can name that is no file there
const NO_FILE = ['ENOENT', 'ENOTDIR', 'EISDIR', 'ENAMETOOLONG'];

/** The hash of the file at `f`, null where there is none. A look that
 * fails otherwise throws: the round waits, and nothing reads as absent. */
function print(f) {
  try {
    return crypto.createHash('sha256').update(fs.readFileSync(f))
      .digest('hex');
  } catch (e) {
    if (NO_FILE.includes(e.code)) return null;
    throw e;
  }
}

/** The make record a shown file is a picture of, the newest first. */
function madeBy(order, hash) {
  const record = (order.records ?? []).findLast((r) => STEPS.includes(
    r.artifact) && r.kind === 'make' && r.files?.some((f) =>
    print(path.resolve(f)) === hash));
  // only the step's own picture can be made again alone
  const main = record && print(path.resolve(record.files[0])) === hash;
  return main ? record.artifact : null;
}

/** Every picture the built pages show: { name, page, shows, step }; a
 * `step` of null is one we cannot make again. */
export function picturesShown(order, file) {
  const dir = path.resolve(path.dirname(file), buildOf(order, file).dir);
  const uploads = intakePictures(order).map((p) => print(
    path.resolve(p.ref)));
  const out = [];
  for (const page of fs.readdirSync(dir, { recursive: true })
    .map(String).filter((f) => f.endsWith('.html')).sort()) {
    const html = fs.readFileSync(path.join(dir, page), 'utf8');
    for (const tag of html.match(IMG) ?? []) {
      const at = path.join(dir, path.dirname(page), attr(tag, 'src'));
      const hash = print(at);
      const name = path.relative(dir, at);
      if (!hash || out.some((p) => p.name === name)) continue;
      out.push({ name, page, shows: attr(tag, 'alt'),
        step: uploads.includes(hash) ? null : madeBy(order, hash) });
    }
  }
  return out;
}

const PICK = 'The client asked for a change to their website. You are '
  + 'given their words and the closed list of the pictures the site shows. '
  + 'Answer JSON only: {"asks": "words" where no other picture is asked '
  + 'for, "pictures" where one or more of the listed are asked to be '
  + 'other, or "unclear" where a picture is asked and you cannot tell '
  + 'which listed one, or it is none of them, "pictures": [exact names]}. '
  + 'Where only one listed picture could be meant, it is that one.';

/** The seat's choice, strictly read; null where it gave none. */
async function pick(c, request, shown) {
  const ask = orderAsk(c.judge.ask ?? claudeAsk, c.file);
  const said = await withUsage({ job: c.jobNumber, step: 'change-picture',
    role: 'account-manager', service: 'website',
    root: c.judge['jobs-root'], spend: readOrderFile(c.file).spend },
  () => ask({ channel: 'build-review', role: 'account-manager',
    step: 'change-picture', system: PICK, files: [],
    task: JSON.stringify({ theClientWrote: request, pictures: shown.map(
      ({ name, page, shows }) => ({ name, page, shows })) }) }));
  return choiceOf(said.text, shown);
}

/** The seat's answer read against the list; null where it gave none. */
export function choiceOf(text, shown) {
  const { value: got, beside } = objectOf(text);
  // the whole answer is the choice: one quoted among words is none
  if (!got || beside) return null;
  if (got?.asks === 'words') return { asks: 'words', names: [] };
  const names = Array.isArray(got?.pictures) ? [...new Set(got.pictures)]
    : [];
  const known = names.length > 0 && names.every((n) => shown.some((p) =>
    p.name === n));
  if (got?.asks === 'pictures') {
    return { asks: known ? 'pictures' : 'unclear', names };
  }
  return got?.asks === 'unclear' ? { asks: 'unclear', names: [] } : null;
}

const newest = (order, step) => order.records.findLast((r) =>
  r.artifact === step && r.kind === 'make');

/** The remade picture before its own judge; signed only on a yes. */
async function judged(c, step) {
  const order = readOrderFile(c.file);
  const made = newest(order, step);
  const r = await reviewOf(order, step, made, c.file,
    { jobNumber: c.jobNumber, deps: c.pictures.judge });
  if (!approvedFor(r.text, versionOf(made))) return { refused: r.text };
  const signed = await signStep({ file: c.file, step, flow: c.flow,
    mark: r.mark }, made, { model: made.model, reviewFile: r.out });
  return signed.ok ? { ok: true } : { wait: signed.message };
}

/** One picture of the ask: bought once, judged, and bought again only
 * where the judge refuses and the order's makes are not spent. */
async function another(c, cr, step, request) {
  // each go on is one more buy than the order's own count
  const deps = { make: c.pictures.make(step), extra: cr.grant ?? 0 };
  // the owner's holds, as the picture judge's own step reads them
  const held = heldWhy(judgingHeld(), c.pictures.judge?.loopCfg
    ?? loopConfig(), unlisted(readOrderFile(c.file).orderId,
    currentScope()));
  if (!deps.make || !c.pictures.judge || held) {
    return { wait: held ?? 'no picture maker or judge is connected' };
  }
  const from = cr.pictures[step] ?? roundOf(readOrderFile(c.file), step);
  cr.pictures[step] = from;
  c.save({ pictures: cr.pictures });
  let points = [request];
  for (;;) {
    const order = readOrderFile(c.file);
    if (roundOf(order, step) > from) {
      const got = await judged(c, step);
      if (!got.refused) return got;
      points = [request, got.refused];
    }
    if (!makeLeft(order, step, deps)) {
      return { hold: `no new picture is left to buy for ${step}` };
    }
    const had = roundOf(order, step);
    const r = await remake({ file: c.file, step, order,
      made: newest(order, step), flow: c.flow, jobNumber: c.jobNumber,
      deps }, points);
    if (roundOf(readOrderFile(c.file), step) === had) {
      return { wait: r.message };
    }
  }
}

/** `{ok}` once every picture asked for is made and passed, or none was
 * asked; `{wait}` to ask again; `{hold}` for the Account Manager. */
export async function changePictures(c, cr, request) {
  const shown = picturesShown(readOrderFile(c.file), c.file);
  if (shown.length === 0) return { ok: true };
  const list = shown.map((p) => `${p.name} (${p.page}: ${p.shows})`)
    .join('; ');
  const said = cr.picked ?? await pick(c, request, shown);
  if (!said) return { wait: 'nobody has said which picture is meant' };
  cr.picked = said;
  cr.pictures ??= {};
  c.save({ picked: said });
  const asked = said.names.map((n) => shown.find((p) => p.name === n));
  if (said.asks === 'unclear' || asked.some((p) => p && !p.step
    && !cr.pictures[p.step])) {
    return { hold: `the client wrote "${request}" and no picture of ours `
      + `can be named or made again. The site shows: ${list}` };
  }
  // a name already remade is shown under its new bytes: by its step
  const steps = said.asks === 'pictures'
    ? [...new Set([...Object.keys(cr.pictures),
      ...asked.map((p) => p?.step).filter(Boolean)])] : [];
  for (const step of steps) {
    const got = await another(c, cr, step, request);
    if (!got.ok) return got;
  }
  return { ok: true };
}
