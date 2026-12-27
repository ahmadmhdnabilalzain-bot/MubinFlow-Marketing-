// What a maker has paid for and not yet filed, kept beside the order: a
// draft answer and a rendered picture, each under the hash of what was
// asked (the way the whole-site build keeps its seat answers). A held
// review, a restart or a passing fault replays them. A finished make
// keeps them until the order holds its record (a stop while filing
// never buys it twice); an answer our own code refuses clears them.
import { writeAtomic } from './atomic-write.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { keptJson, paidFile, paidPrint } from './needed-file.mjs';
import { dirOf } from './make-util.mjs';

const sha = (v) => crypto.createHash('sha256').update(JSON.stringify(v))
  .digest('hex').slice(0, 24);
/** Set on what the model or picture seam itself threw. */
const SEAM = Symbol('seam');
const seam = async (job) => {
  try { return await job(); } catch (e) {
    if (e && typeof e === 'object') e[SEAM] = true;
    throw e;
  }
};

function store(orderFile, step) {
  // found when used: a refusal before any call needs no order file
  const folder = () => path.join(dirOf(orderFile), 'paid', step);
  const at = (key, ext) => path.join(folder(), `${key}.${ext}`);
  const row = orderFile && { order: orderFile };
  return {
    read(key) {
      return keptJson(at(key, 'json'), 'kept paid answer', row);
    },
    bytes: (key, sha) => paidFile(at(key, 'bin'), sha, row),
    /** The record is written last: a half-written entry is not read. */
    write(key, value, bytes) {
      fs.mkdirSync(folder(), { recursive: true });
      if (bytes) {
        writeAtomic(at(key, 'bin'), bytes);
        value = { ...value, sha: paidPrint(bytes) };
      }
      fs.writeFileSync(`${at(key, 'json')}.tmp`, JSON.stringify(value));
      fs.renameSync(`${at(key, 'json')}.tmp`, at(key, 'json'));
    },
    clear() {
      if (!orderFile || !fs.existsSync(folder())) return;
      for (const f of fs.readdirSync(folder())) {
        fs.rmSync(path.join(folder(), f), { force: true });
      }
    },
  };
}

/** The draft step of `ask` replayed when already answered. Review and
 * adjust are asked afresh: an unreadable one must not be replayed. */
const askOnce = (kept, seen) => (ask, { same } = {}) => async (c) => {
  if (c.step !== 'draft') return seam(() => ask(c));
  const asked = sha(['ask', c.model, c.system, c.task]);
  // the same words asked twice in one run are two answers, not one
  // (`same`: an answer to be kept for the run, such as a page's shader)
  seen.set(asked, same ? 1 : (seen.get(asked) ?? 0) + 1);
  const key = `${asked}-${seen.get(asked)}`;
  const have = kept.read(key);
  if (have) return have;
  const r = await seam(() => ask(c));
  kept.write(key, { text: r.text, model: r.model, costUsd: r.costUsd,
    ...(r.callId ? { callId: r.callId } : {}) });
  return r;
};

/** A render replayed when the same one was already paid for. `of`: what
 * names it (the unit, the stage, the prompt, the model, the pictures). */
const renderOnce = (kept) => async (of, render) => {
  const key = sha(['render', of]);
  const have = kept.read(key);
  if (have) {
    const { sha, ...rest } = have;
    return { ...rest, png: kept.bytes(key, sha) };
  }
  const r = await seam(render);
  const { png, ...rest } = r;
  kept.write(key, rest, png);
  return r;
};

/** A reading of the words kept, so a silent render asks no seat again. */
const readOnce = (kept) => async (of, ask) => {
  const key = sha(['reading', of]);
  const have = kept.read(key);
  if (have) return have.text;
  const text = await ask();
  kept.write(key, { text });
  return text;
};

export const refsKey = (refs) => refs.map((r) => sha(
  Buffer.from(r.bytes).toString('base64')));

const MADE = 'made';
const recordKey = (r) => JSON.stringify([r.artifact, r.started,
  r.finished]);

/** True when the order file holds a record of the last finished make. */
function onOrder(orderFile, made) {
  if (!made?.length || !fs.existsSync(orderFile)) return false;
  const held = new Set((JSON.parse(fs.readFileSync(orderFile, 'utf8'))
    .records ?? []).map(recordKey));
  return made.some((k) => held.has(k));
}

/** Drops what was kept for a step, as when the flow refuses its record. */
export const forgetPaid = (orderFile, step) => store(orderFile, step).clear();

/** Runs one maker over what it paid for before. `make({ ask, render })`
 * returns the maker's result; `reading(of, ask)` keeps a prompt's second
 * reading. */
export async function paidOnce(orderFile, step, make) {
  const kept = store(orderFile, step);
  const tools = { ask: askOnce(kept, new Map()), render: renderOnce(kept),
    reading: readOnce(kept) };
  // filed since: a new make of this step is asked afresh
  if (orderFile && onOrder(orderFile, kept.read(MADE))) kept.clear();
  try {
    const r = await make(tools);
    // held: the drafts wait for the review; anything else is finished
    if (r?.ok !== false && r?.records?.length && orderFile
      && fs.existsSync(orderFile)) {
      kept.write(MADE, r.records.map(recordKey));
    } else if (!(r?.ok === false && r.code === 'not-connected')) {
      kept.clear();
    }
    return r;
  } catch (e) {
    // our own refusal of an answer: the next run asks for a new one
    // a kept answer that cannot be read is bought once: it stays
    if (!e?.[SEAM] && !e?.unreadable) kept.clear();
    throw e;
  }
}
