// The record of a maker's prompt, and the one door that holds a paid call
// to it (LEDGER 5bq, 4ty, 4tz). An agent writes the prompt from the
// maker's guide pages (org/craft-handover.json), a second reading adjusts
// it, and the record names both calls and the mark of the exact words.
// The usage gateway asks `takeRecord` before it pays: a filed record
// pays for one call (or the candidates it declares), so a retry or a
// remake needs a record of its own. Speech is the client's approved
// script: its record is the approval.
//
// For a road: build the record when the prompt is final (`buildRecord`,
// or `speechRecord`), hand it to `fileRecord`, then call the maker with
// exactly that prompt.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { makerRows, ROOT } from './craft-handover.mjs';
import { modelOf } from './usage-meter.mjs';
import { WATCHERS } from './usage-kind.mjs';

export const RECORD_FILE = 'prompt-records.jsonl';
const WRITER_SEAT = 'generation-specialist';

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const flat = (s) => String(s).replace(/[*_`>#-]+/g, ' ')
  .replace(/\s+/g, ' ').trim().toLowerCase();
const spoken = (s) => String(s).replace(/\[[^\]]*\]/g, ' ')
  .replace(/\s+/g, ' ').trim();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const list = (v) => (Array.isArray(v) ? v : []);
const seatModel = (seat) => JSON.parse(read('org/runtime.json'))
  .models[seat];

/** The maker's guide files of a model; throws for an unknown maker. */
export const requiredGuides = (model) => [...new Set(makerRows(model)
  .map(([file]) => file))];

/** The guide files with their marks. */
export const marksOf = (files) => files.map((file) => ({ file,
  sha256: sha(read(file)) }));

/** The record of one written and second-read prompt. `guides`: the files
 * the writer was handed; left out, the maker's pages (the road must then
 * have handed them whole). */
export function buildRecord({ prompt, model, seat = WRITER_SEAT,
  writerModel, writerCallId, reviewCallId, followed, adjustments = [],
  guides }) {
  return { seat, model: writerModel ?? seatModel(seat), writerCallId,
    reviewCallId, maker: model,
    guides: marksOf([...new Set(guides ?? requiredGuides(model))]),
    followed: list(followed), adjustments, promptSha: sha(prompt) };
}

/** The voice lines of an approved script filed on the order
 * (`<piece>.approved.json`, social-script-approval.mjs); '' when the file
 * is not one. */
function approvedLines(file) {
  if (!String(file).endsWith('.approved.json') || !fs.existsSync(file)) {
    return '';
  }
  const { script } = JSON.parse(fs.readFileSync(file, 'utf8'));
  return spoken([...String(script).matchAll(/^Voice: (.*)$/gm)]
    .map((m) => m[1]).filter((line) => line !== 'none').join(' '));
}

/** The filed approval in `dir` that holds these words, or ''. */
export const approvalOf = (dir, words) => fs.readdirSync(dir)
  .map((f) => path.join(dir, f))
  .find((f) => approvedLines(f).includes(spoken(words))) ?? '';

/** The record of speech: the script and its filed approval. */
export const speechRecord = ({ script, approval }) => ({ kind: 'speech',
  approval, script, promptSha: sha(script) });

function speechFaults(r, text) {
  return [...(approvedLines(r.approval).includes(spoken(r.script)) ? []
    : ['no filed approval of the client holds these words']),
  ...(spoken(text) === spoken(r.script) ? []
    : ['the words sent are not the approved script'])];
}

function guideFaults(r, model) {
  const have = new Map(list(r.guides).map((g) => [g.file, g.sha256]));
  return requiredGuides(model).flatMap((f) => {
    if (!have.has(f)) return [`the record lacks the guide ${f}`];
    return have.get(f) === sha(read(f)) ? []
      : [`the guide ${f} has changed since the prompt was written`];
  });
}

function followedFaults(r) {
  const corpus = flat(list(r.guides).map((g) => read(g.file)).join('\n'));
  const lines = list(r.followed);
  return lines.length && lines.every((l) => flat(l).length > 15
    && corpus.includes(flat(l))) ? []
    : ['the record quotes no guide line followed'];
}

/** Why `prompt` may not be paid for on this record; [] when it may.
 * `model` is the maker's model. */
export function recordFaults(record, prompt, model) {
  if (!record) return ['the prompt has no written record (5bq, 4tz)'];
  if (record.kind === 'speech') return speechFaults(record, prompt);
  return [...guideFaults(record, model),
    ...(record.seat && record.model ? []
      : ['the record names no writing seat and model']),
    ...(record.writerCallId && record.reviewCallId
      && record.writerCallId !== record.reviewCallId ? []
      : ['the record lacks its writer or second reading call']),
    ...(Array.isArray(record.adjustments) ? []
      : ['the record holds no adjustments of the second reading']),
    ...followedFaults(record),
    ...(record.promptSha === sha(prompt) ? []
      : ['the prompt sent is not the prompt on record'])];
}

/** The writer's and the second reading's calls must be answered calls in
 * the job's usage lines: a made-up id buys nothing. */
function callFaults(r, lines) {
  if (r.kind === 'speech') return [];
  const answered = (id) => lines.some((l) => l.callId === id
    && l.outcome === 'ok');
  return [r.writerCallId, r.reviewCallId].filter((id) => !answered(id))
    .map((id) => `the record's call ${id} is not an answered call of `
      + 'this job');
}

// ---- which calls are a maker's ----

// the video makers are org/gen-models.json's (an id, or the folder its
// endpoints sit in); an endpoint may also say "video"
const videoRoots = () => JSON.parse(read('org/gen-models.json')).video
  .flatMap((m) => m.names).map((n) => (n.includes('/')
    ? n.slice(0, n.lastIndexOf('/') + 1) : n));
const isVideo = (model) => /video/i.test(model)
  || videoRoots().some((root) => model.startsWith(root));
const LISTEN = /speech-to-text|scribe|audio-isolation|forced-alignment/;
const GOOGLE_MAKER = /image|banana|veo|imagen|lyria/i;

// a picture part holds no words and adds nothing to the prompt
const joined = (x) => list(x).map((i) => i.text).filter(Boolean)
  .join('\n');
const speechText = (j) => (Array.isArray(j.inputs) ? joined(j.inputs)
  : j.text);

function falKind(model, j) {
  if (WATCHERS.has(model) || LISTEN.test(model)) return null;
  if (/elevenlabs\/(tts|text-to-dialogue)/.test(model)) {
    return ['speech', speechText(j)];
  }
  const text = j.prompt ?? j.text;
  if (isVideo(model)) return ['film', text];
  if (/music|sound/.test(model)) return ['sound', text];
  if (/to-3d|hunyuan-3d/.test(model)) return ['3d', text];
  return [/edit/.test(model) ? 'picture-edit' : 'picture', text];
}

function elevenKind(p, j) {
  if (/text-to-(speech|dialogue)/.test(p)) return ['speech', speechText(j)];
  if (/\/music/.test(p)) {
    return ['sound', j.prompt ?? (j.composition_plan
      && JSON.stringify(j.composition_plan))];
  }
  if (/sound-generation/.test(p)) return ['sound', j.text];
  if (/text-to-voice/.test(p)) return ['voice', j.voice_description];
  return null;
}

function googleKind(model, j) {
  const out = j.generationConfig?.responseModalities ?? [];
  if (!GOOGLE_MAKER.test(model) && !out.includes('IMAGE')) return null;
  const parts = list(j.contents).flatMap((c) => c.parts ?? []);
  const text = [joined(parts), ...list(j.instances).map((i) => i.prompt),
    typeof j.input === 'string' ? j.input : joined(j.input)]
    .filter(Boolean).join('\n');
  if (/lyria/i.test(model)) return ['sound', text];
  if (/veo/i.test(model)) return ['film', text];
  const edit = parts.some((x) => x.inline_data ?? x.inlineData);
  return [edit ? 'picture-edit' : 'picture', text];
}

function kindAndText(r, model) {
  const j = r.json ?? {};
  if (r.provider === 'fal') return falKind(model, j);
  if (r.provider === 'elevenlabs') return elevenKind(r.path, j);
  if (r.provider === 'google') return googleKind(model, j);
  if (r.provider === 'higgsfield') {
    return [isVideo(model) ? 'film' : 'picture', j.prompt];
  }
  if (r.provider === 'runpod') return ['film', j.input?.prompt];
  return null;
}

/** { kind, model, prompt } of a metered request that makes a thing from
 * words, or null (thinking, listening, or no words sent). */
export function makerCall(r) {
  const model = modelOf(r);
  const got = kindAndText(r, model);
  if (!got || typeof got[1] !== 'string' || !got[1]) return null;
  return { kind: got[0], model, prompt: got[1] };
}

// ---- the register ----

const filed = [];

/** Files a record for the next paid call of its prompt. `draws`: how
 * many candidates of this one reviewed prompt are declared. */
export function fileRecord(record, { draws = 1 } = {}) {
  filed.push({ record, left: draws });
}

/** Puts the record a paid draw of `prompt` left in the job folder `dir`
 * back in the register: a later run draws of the same reviewed prompt. */
export function refileRecord(dir, prompt) {
  const file = path.join(dir, RECORD_FILE);
  if (!fs.existsSync(file)) return;
  const last = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)
    // a line a dying run left half written holds nothing
    .flatMap((line) => {
      try { return [JSON.parse(line)]; } catch { return []; }
    })
    .findLast((r) => r.promptSha === sha(prompt));
  if (!last) return;
  const { paidFor, ...record } = last;
  fileRecord(record);
}

const keyOf = (call) => (call.kind === 'speech' ? spoken(call.prompt)
  : call.prompt);
const keyOfRecord = (r) => (r.kind === 'speech' ? sha(spoken(r.script))
  : r.promptSha);

/** The door: {} for a call that makes nothing from words; { why } to
 * refuse it; { promptSha } once a sound record is spent on it and
 * written to the job folder `dir`, whose usage `lines` show its calls. */
export function takeRecord(r, dir, lines) {
  const call = makerCall(r);
  if (!call) return {};
  const key = sha(keyOf(call));
  const at = filed.findLastIndex((f) => keyOfRecord(f.record) === key);
  const hit = filed[at];
  const faults = recordFaults(hit?.record, call.prompt, call.model);
  if (!faults.length) {
    faults.push(...callFaults(hit.record, lines));
    // a record naming a call that never happened is thrown away
    if (faults.length) filed.splice(at, 1);
  }
  if (faults.length) {
    return { why: `a ${call.kind} of ${call.model} is refused: ${
      faults.join('; ')}` };
  }
  hit.left -= 1;
  if (hit.left < 1) filed.splice(at, 1);
  fs.appendFileSync(path.join(dir, RECORD_FILE), `${JSON.stringify(
    { ...hit.record, paidFor: call.kind })}\n`);
  return { promptSha: sha(call.prompt) };
}
