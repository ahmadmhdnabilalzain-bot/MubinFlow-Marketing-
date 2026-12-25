// The owner's pick of a concept card (LEDGER 4yg, 4yo): the card path's
// half of `owner-pick`. Only a card that was shown, with its picture on
// file, can be picked; the pick keeps the owner's words verbatim, the
// picture's fingerprint and the fixes the expansion must apply. The
// pick file: { "ids": ["card-s-3"], "words": "...", "fixes": {
// "banned": [..], "menu": [..], "noFigures": [..] } }.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cardPickOf, repickFaults } from './concept-set.mjs';
import { ownerJudges } from './judge-by.mjs';
import { keepShown } from './option-keep.mjs';
import { madeProblems } from './picture-record.mjs';
import { logEvent, openMakeHost, refuse, rel } from './make-util.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const said = (v) => typeof v === 'string' && v.trim() !== '';

export { cardPickOf };

export const pictureFingerprint = (file) => `sha256:${crypto
  .createHash('sha256').update(fs.readFileSync(file)).digest('hex')}`;

const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {
    return null;
  }
};

/** Where the card record and a card's picture sit beside the order. */
export function cardFiles(orderFile, id) {
  const docs = path.join(path.dirname(path.resolve(orderFile)), 'docs');
  return { cards: path.join(docs, 'concept-cards.json'),
    picture: path.join(docs, 'card-preview', String(id), 'preview.png') };
}

/** Whether a picture may be shown to a client: only one that passed its
 * check, or one the lead recorded as a draft, its reasons beside it.
 * { outcome, why? } */
export function shownCheck(picture) {
  const dir = path.dirname(picture);
  const check = readJson(path.join(dir, 'check.json'));
  if (check?.outcome === 'passed') return { outcome: 'passed' };
  const draft = readJson(path.join(dir, 'draft.json'));
  if (draft && draft.picture === pictureFingerprint(picture)) {
    return { outcome: 'draft' };
  }
  return { outcome: check?.outcome ?? 'not read', why: 'the picture did not '
    + `pass its check, so it is not shown (4yg): ${list(check?.reasons)
      .join('; ') || 'no check on file'}` };
}

/** The lead's recorded act of showing a failed picture as a draft: who,
 * when and every reason it failed. It is never a pass. */
export function recordDraft(picture, by, at) {
  if (!said(by)) throw new Error('a draft needs who shows it');
  const check = readJson(path.join(path.dirname(picture), 'check.json'));
  const reasons = list(check?.reasons);
  if (!reasons.length) throw new Error('a draft needs the failed check\'s '
    + 'reasons on file');
  const row = { by, at, outcome: 'draft', reasons,
    picture: pictureFingerprint(picture) };
  fs.writeFileSync(path.join(path.dirname(picture), 'draft.json'),
    `${JSON.stringify(row, null, 2)}\n`);
  return row;
}

/** Why a card pick is refused; [] when it stands. `role` is who picks:
 * the client picks on their own order, the owner on an owner order. */
export function cardPickProblems(order, orderFile, pick, by,
  role = 'owner') {
  const out = [];
  if (!(role === 'client' && order.job === 'client') && !ownerJudges(order)) {
    out.push('owner-pick: this order is not judged by its owner');
  }
  const ids = list(pick?.ids);
  if (ids.length !== 1) out.push('owner-pick: pick exactly one card');
  else out.push(...repickFaults(order, ids[0]));
  if (!said(by)) out.push('owner-pick needs --by <owner>');
  if (!said(pick?.words)) {
    out.push('owner-pick: a card pick carries the owner\'s words');
  }
  const files = cardFiles(orderFile, ids[0]);
  const rec = readJson(files.cards);
  if (!rec) return [...out, 'owner-pick: the order has no concept cards'];
  if (ids.length === 1 && !(list(rec.shown).includes(ids[0])
    && list(rec.kept).some((k) => k.id === ids[0]))) {
    out.push(`owner-pick: card ${ids[0]} was not shown to the owner`);
  } else if (ids.length === 1 && !fs.existsSync(files.picture)) {
    out.push(`owner-pick: card ${ids[0]} has no picture on file`);
  } else if (ids.length === 1 && shownCheck(files.picture).why) {
    out.push(`owner-pick: ${shownCheck(files.picture).why}`);
  } else if (ids.length === 1) {
    out.push(...madeProblems(files.picture).map((p) => `owner-pick: ${p}`));
  }
  return out;
}

/** Why the recorded pick's picture no longer stands; [] when it does. */
export function cardPictureProblems(order) {
  const c = cardPickOf(order);
  if (!c) return [];
  const file = path.resolve(c.pictureFile);
  if (!fs.existsSync(file) || pictureFingerprint(file) !== c.picture) {
    return [`sign-off: the picture of ${c.id} the owner picked is gone or `
      + 'changed (4qe)'];
  }
  return madeProblems(file).map((p) => `sign-off: ${p}`);
}

/** The pick as the order holds it. */
export function cardPickRecord(orderFile, pick, by, at) {
  const id = pick.ids[0];
  const files = cardFiles(orderFile, id);
  return { ids: [id], by: String(by).trim(),
    words: pick.words, at,
    card: { id, picture: pictureFingerprint(files.picture),
      pictureFile: rel(files.picture), cards: rel(files.cards),
      readerOutcome: shownCheck(files.picture).outcome,
      fixes: pick.fixes ?? {} } };
}

const CARD_PICK_STEP = 'concept-card-pick';

/** The card picked says how it moves (`suits`), so the pick is the
 * motion choice. What the client chose earlier by themselves stands;
 * a later pick replaces what an earlier pick set. A card filed before
 * `suits` chooses nothing and the design step chooses as before. */
function motionOfPick(order, orderFile, ownerPick) {
  const { id } = ownerPick.card;
  const card = list(readJson(cardFiles(orderFile, id).cards)?.kept)
    .find((k) => k.id === id)?.filled;
  const own = order.motion && order.motion.from !== 'pick';
  if (own) return order;
  const { motion: _earlier, ...rest } = order;
  return card?.suits
    ? { ...rest, motion: { motion: card.suits, from: 'pick',
      card: id, words: card.motion } }
    : rest;
}

/** 4nz: the order with the pick on it and every card shown kept beside
 * it: ids in the order shown, each with its picture's fingerprint. */
export function keepCardShown(order, orderFile, ownerPick, at) {
  const ids = readJson(cardFiles(orderFile, ownerPick.card.id).cards)
    .shown;
  const shown = ids.map((id) => {
    const f = cardFiles(orderFile, id).picture;
    return { id, picture: fs.existsSync(f) ? pictureFingerprint(f) : null };
  });
  return keepShown({ ...motionOfPick(order, orderFile, ownerPick),
    ownerPick: { ...ownerPick, shown } },
    CARD_PICK_STEP, ids, ownerPick.card.id, at);
}

/** The one seam that puts a card pick on an order, for the command line
 * and the app alike: checked, then stored with the set shown. */
export function takeCardPick(order, orderFile, pick, by, at,
  role = 'owner') {
  const problems = cardPickProblems(order, orderFile, pick, by, role);
  if (problems.length > 0) return { problems, order };
  const ownerPick = cardPickRecord(orderFile, pick, by, at);
  return { problems, order: keepCardShown(order, orderFile, ownerPick, at) };
}

/** `owner-pick` of a card. `deps`: { read, write }. */
export async function cardPickCommand(file, pick, opts, deps) {
  const order = deps.read(file);
  const bad = cardPickProblems(order, file, pick, opts.by);
  if (bad.length > 0) return refuse(bad);
  const at = new Date().toISOString();
  const ownerPick = cardPickRecord(file, pick, opts.by, at);
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: ownerPick.by }, 'order-file',
      undefined, 'owner-pick', `${ownerPick.by} picked card ${
        ownerPick.card.id} (${ownerPick.card.picture}): "${pick.words}"`);
    deps.write(file, keepCardShown(order, file, ownerPick, at));
  } finally { await w.close(); }
  console.log(`OWNER-PICK ${file}: ${ownerPick.card.id} "${pick.words}" `
    + ownerPick.card.picture);
}
