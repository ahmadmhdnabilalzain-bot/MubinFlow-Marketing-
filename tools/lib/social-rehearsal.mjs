// The rehearsal of one social order (see social-order-rehearsal.mjs):
// the clock is turned by hand and the owner answers what is in front of
// them: one comment, one changed script, every piece approved.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { folderProfile, openFolderOrder, socialOf } from
  './social-order-folder.mjs';
import { testPayment } from './social-order-pay.mjs';
import { openRun, shape } from './social-run.mjs';
import { standIns } from './social-rehearsal-standins.mjs';
import { standInArabic } from './social-arabic.mjs';
import { execFileSync } from 'node:child_process';
import { loopWriter, ReviewHeld } from './social-loop.mjs';

const MINUTE = 60_000, START = Date.parse('2026-12-23T06:00:00Z');

/** The order of `from`, opened in `folder` on the stand-ins and paid by a
 * stand-in event, the clock turned by hand: each tick is a minute later. */
async function setup(from, folder, fakes, say) {
  const { fileRecords } = await import(
    '../../packages/worker-service/src/records.ts');
  const { markSocialPaid } = await import(
    '../../packages/worker-service/src/social-order-store.ts');
  const records = fileRecords(path.join(folder, 'records'));
  const o = await openFolderOrder(records, from, ['en']);
  await markSocialPaid(records, o.client, o.id, testPayment({
    client: o.client, order: o.id, amount: 90000, id: `rehearsal-${o.id}`,
    nowMs: START }));
  // stand-ins teach a copy of the client's profile, never the filed one
  const profile = path.join(folder, 'profile.json');
  fs.copyFileSync(path.resolve(import.meta.dirname, '../..',
    o.order.profile.file), profile);
  let now = START;
  const run = await openRun({ records, from, client: o.client, id: o.id,
    folder, say, clock: () => now,
    wiring: { model: 'stand-in', agents: fakes.agents,
      profile: folderProfile(records, from, profile),
      pictures: fakes.pictures, motion: fakes.motion,
      genPorts: async () => fakes.film, describe: fakes.describe,
      arabicGate: standInArabic, catalogue: 'CATALOGUE',
      designer: fakes.designer, talkAsk: fakes.talkAsk } });
  return { ...run, of: o,
    tick: () => { now += MINUTE; return run.tick(); } };
}

const newVoice = (text) => text.replace(/^Voice: .*$/m,
  'Voice: One team, and you approve it.');

/** What the owner says to the first thing in front of them. */
function answer(pieces, said) {
  for (const p of pieces) {
    if (p.scripting?.status === 'open') {
      return p.form === 'cinematic'
        ? { piece: p.id, kind: 'script-edit',
          text: newVoice(p.scripting.text.en) }
        : { piece: p.id, kind: 'script-approve' };
    }
    if (p.status !== 'waiting') continue;
    if (p.id === 'p1' && !said.comment) {
      said.comment = true;
      return { piece: p.id, kind: 'comment', text: 'warmer light' };
    }
    return { piece: p.id, kind: 'approve' };
  }
  return null;
}

/** Ticks and answers until delivery, or until nothing moves. */
async function drive(run, say) {
  const said = {};
  let last = '', idle = 0;
  for (let i = 0; i < 20 * run.of.count && idle < 4; i++) {
    for (const x of await run.tick()) {
      if (x.status !== 'done') say(`  job: ${JSON.stringify(x)}`);
    }
    const rec = await run.state();
    const seen = (rec?.pieces ?? []).map(shape).join(' | ');
    if (seen !== last) say(`  tick ${i + 1}: ${seen || rec?.step}`);
    idle = seen === last ? idle + 1 : 0;
    last = seen;
    if (rec?.delivered) return rec;
    const a = answer(rec?.pieces ?? [], said);
    if (a) {
      say(`  owner: ${a.kind} on ${a.piece}`);
      await run.act(a);
      idle = 0;
    }
  }
  return run.state();
}

async function report(run, rec, fakes, say) {
  const count = (k) => fakes.log.filter((l) => l.call === k).length;
  const writes = fakes.log.filter((l) => l.call === 'write');
  say('the brief names no language: English only, no Arabic made');
  say(`writer was told: goal "${writes[0]?.goals}", `
    + `${writes[0]?.forbidden} forbidden things, `
    + `${writes.at(-1)?.notes} notes on the last piece`);
  say(`stand-in calls: ${['write', 'repair', 'revise', 'seat', 'picture',
    'design', 'motion-render'].map((k) => `${k} ${count(k)}`).join(', ')}`);
  const { client: c, id } = run.of;
  const messages = await run.ws.queuedMessages?.(run.records, c) ?? [];
  if (messages.length) say(`messages to the owner: ${messages.map((m) =>
    m.key.replace(`social/${id}/`, '')).join(', ')}`);
  for (const p of rec.pieces) {
    say(`delivered piece ${shape(p)}: ${p.files.join(' ')}`);
  }
}

/** What was handed over, and what the changed script became. */
function handedOver(folder, rec, say) {
  const film = rec.pieces.find((p) => p.form === 'cinematic');
  const voice = /^Voice: (.*)$/m.exec(film?.scripting?.text.en)?.[1];
  say(`changed script of ${film?.id}, voice line now: ${voice}`);
  const dir = path.join(folder, 'zips');
  const zips = fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true })
    .filter((f) => String(f).endsWith('.zip')) : [];
  for (const z of zips) {
    const names = execFileSync('unzip', ['-Z1', path.join(dir, z)],
      { encoding: 'utf8' }).trim().split('\n');
    say(`delivery zip, ${names.length} files (folders -02 are the story `
      + 'copies, 4ul):');
    for (const n of names) say(`  ${n}`);
  }
}

/** The stop the real run meets today: the writer's own loop, on the
 * committed config, with a fake seat (no model call). */
async function realWriter({ records, of }, say, dir) {
  const facts = await records.get('social-facts',
    `${of.client}/${of.id}`);
  const ask = async (c) => ({ text: '[]', model: c.model });
  try {
    const write = loopWriter(ask, { folder: { dir } });
    await write(facts.brief, ['2026-12-28'], 'instagram', '',
      [], ['a post (kind post)']);
    say('real writer: the review is not held');
  } catch (e) {
    if (!(e instanceof ReviewHeld)) throw e;
    say(`real writer, committed config: stops with "${e.message}"`);
  }
}

/** Whether the whole order of the folder `from` was delivered; `say`
 * takes each line. */
export async function rehearse(say, from) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'rehearsal-'));
  const fakes = standIns();
  say(`Social order ${socialOf(from).id}, rehearsal on stand-ins `
    + '(nothing spent or posted)');
  say('Posts and carousels are laid out per order (stand-in designer,');
  say('real renderer); the held design families are not used.');
  say('No publisher or social account is configured.');
  const run = await setup(from, folder, fakes, say);
  const rec = await drive(run, say);
  await report(run, rec, fakes, say);
  handedOver(folder, rec, say);
  await realWriter(run, say, folder);
  const good = Boolean(rec.delivered)
    && rec.pieces.length === run.of.count
    && rec.pieces.every((p) => p.status === 'approved');
  say(good ? 'RESULT: every piece approved and handed over.'
    : 'RESULT: NOT delivered.');
  return good;
}
