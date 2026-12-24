// The symbol of a logo (LEDGER 5be): an idea written for this brand
// comes first, then a picture request made from it, then the doors that
// refuse any symbol not made that way. Code writes letters only (5bd);
// it never draws the symbol.
import './logo-tsx.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { clicheRubric, vocabulary } from './logo-ban-cliche.mjs';
import { ROUNDS } from './logo-rounds.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;
const src = (p) => new URL(`../../packages/media-gen/src/${p}`,
  import.meta.url).href;
const { buildPrompt } = await import(src('prompt-build.ts'));
const { falCost } = await import(src('fal-cost.ts'));

export const CANDIDATES = ROUNDS.candidates;
/** The models a symbol may be asked of (5be). */
export const SYMBOL_MODELS = {
  nano_banana_3: { endpoint: 'google/nano-banana-3', family: 'nano-banana',
    body: { resolution: '1K', num_images: 1 } },
  flux_3_1: { endpoint: 'blackforestlabs/flux-3.1/text-to-image' },
  muse_image_2: { endpoint: 'meta/muse-image-2' },
};
export const sha = (x) => createHash('sha256').update(x).digest('hex');

// a drawn path smuggled into a text field
const DRAWN = /<svg|<path|\bd\s*=\s*"|[MLC]\s?-?\d+[ ,]+-?\d+\s*[LCHVZ]/;

/** What is wrong with an idea: empty means it may be judged. */
export function ideaFaults(idea) {
  const out = [];
  for (const k of ['says', 'why', 'subject']) {
    if (String(idea?.[k] ?? '').trim().length < 12) {
      out.push(`the idea does not write "${k}"`);
    }
  }
  if (!Array.isArray(idea?.rivals) || !idea.rivals.length
    || !idea.rivals.every((r) => String(r).trim().length > 2)) {
    out.push('the idea does not write what rivals use');
  }
  if (DRAWN.test(JSON.stringify(idea ?? {}))) {
    out.push('a symbol drawn as paths by an agent is refused (5be)');
  }
  return out;
}

/** The cliche subject words of `text`: notes for the reader of the idea
 * or piece (5br), never a fault by themselves. */
export function clicheHits(text, { sector, vocab = vocabulary() } = {}) {
  const words = ` ${String(text ?? '').toLowerCase()} `;
  return Object.entries(vocab).filter(([tag, v]) => !v.except?.includes(
    sector) && new RegExp(`\\b${tag.replace(/-/g, '[ -]?')}s?\\b`)
    .test(words)).map(([tag, v]) => ({ tag, ban: v.ban }));
}

const clicheNotes = (idea, sector) => clicheHits(idea?.subject,
  { sector }).map((c) => ` Note from code, answer it: the subject names `
    + `"${c.tag}" (ban-${c.ban}); is it that cliche here?`).join('');

/** The judge reads the idea against the 150 bans (4ta), before money is
 * spent. No judge, or no clear yes, is a no. */
export async function judgeIdea(idea, judge, sector) {
  if (!judge) return { ok: false, reasons: ['no judge read the idea'] };
  const r = await judge({ idea, rubric: `${clicheRubric()}\nJudge this `
    + 'symbol idea, not a picture, against all 150 logo bans you hold, '
    + 'by meaning.' + clicheNotes(idea, sector) + ' '
    + 'Reply approve only if it commits none and is this brand\'s own.' });
  return { ok: r?.verdict === 'approve', reasons: r?.reasons ?? [] };
}

/** Why a model may not be asked: no complete guide record (5aw), or no
 * request dialect for it yet. */
export function modelFaults(model, root = ROOT) {
  const m = SYMBOL_MODELS[model];
  if (!m) return [`${model}: not a model for a symbol`];
  const dir = path.join(root, 'org', 'guide-coverage');
  const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const has = fs.existsSync(dir) && fs.readdirSync(dir, {
    withFileTypes: true }).some((d) => d.isDirectory()
    && json(path.join(dir, d.name, 'index.json')).model === model);
  const pending = fs.existsSync(path.join(dir, 'pending.json'))
    && json(path.join(dir, 'pending.json'))[model];
  return [
    ...(has && !pending ? [] : [`${model}: no complete guide record (5aw)`]),
    ...(m.family ? [] : [`${model}: no request dialect yet`])];
}

/** The picture request of one idea, with its estimated cost. */
export function buildSymbolRequest(idea, model, root = ROOT) {
  const faults = modelFaults(model, root);
  if (faults.length) return { ok: false, faults };
  const m = SYMBOL_MODELS[model];
  const built = buildPrompt({ family: m.family, kind: 'illustration',
    aspect: '1:1', use: 'one flat symbol for a business',
    subject: idea.subject.trim().replace(/\.$/, ''),
    scene: 'alone and centred on a plain white ground with a wide empty '
      + 'margin',
    framing: 'the one symbol centred, filling two thirds of the square',
    style: 'a single solid black colour, flat shapes of even weight, few '
      + 'large parts with clean edges that still read very small' });
  if (!built.ok) return { ok: false,
    faults: built.refusals?.map((r) => r.message) ?? ['prompt refused'] };
  const body = { prompt: built.prompt, ...built.fields, ...m.body };
  const micros = falCost(m.endpoint, body);
  if (typeof micros !== 'number') return { ok: false, faults: [micros] };
  return { ok: true, request: { model, endpoint: m.endpoint, body,
    costUsd: micros / 1e6, ideaSha: sha(JSON.stringify(idea)),
    id: sha(JSON.stringify([m.endpoint, body])) } };
}

/** Why this symbol may not be used (the doors). A master stands only
 * with the request and the picture behind it. */
export function symbolFaults(symbol) {
  const { master, request, pictureSha } = symbol ?? {};
  if (!master?.d) return ['there is no clean master'];
  const out = [];
  if (!request?.body?.prompt || request.id
    !== sha(JSON.stringify([request.endpoint, request.body]))) {
    out.push('a master with no picture request behind it is refused (5be)');
  }
  if (!pictureSha || master.pictureSha !== pictureSha) {
    out.push('the master was not cleaned from the picture of its request');
  }
  if (master.sha !== sha(master.d)) {
    out.push('the master was changed by hand after cleaning: a symbol '
      + 'drawn as paths by an agent is refused (5be)');
  }
  if (!(master.nodes <= 64)) out.push('a raw trace is not a master');
  return out;
}
