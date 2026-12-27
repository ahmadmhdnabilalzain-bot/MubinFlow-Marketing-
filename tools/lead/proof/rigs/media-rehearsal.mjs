// The rehearsal of our own social order (see
// social-order-rehearsal.mjs) with the real media doors:
// the clock is turned by hand and the owner answers what is in front of
// them: one comment, one changed script, every piece approved.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { OWN, openOwnOrder, ownProfile } from './social-own-order.mjs';
import { openRun, shape } from './social-run.mjs';
import { standIns } from './social-rehearsal-standins.mjs';
import { standInArabic } from './social-arabic.mjs';
import { execFileSync } from 'node:child_process';
import { loopWriter, ReviewHeld } from './social-loop.mjs';
import { ownSite } from './own-site.mjs';

const { client: C, order: O } = OWN;
const MINUTE = 60_000, START = Date.parse('2026-12-23T06:00:00Z');
const profileOfSite = () => new URL(`../../${ownSite()}/client-profile.json`,
  import.meta.url);

/** A fresh order in `folder` on the stand-ins, the clock turned by hand:
 * each tick is a minute later. */
async function setup(folder, fakes, say) {
  const { fileRecords } = await import(
    '../../packages/worker-service/src/records.ts');
  const records = fileRecords(path.join(folder, 'records'));
  await openOwnOrder(records, ['en']);
  // stand-ins teach a copy of our profile, never the filed one
  const profile = path.join(folder, 'profile.json');
  fs.copyFileSync(profileOfSite(), profile);
  let now = START;
  const run = await openRun({ records, folder, say, clock: () => now,
    wiring: { model: 'stand-in', agents: fakes.agents,
      profile: ownProfile(records, profile),
      motion: fakes.motion,
      describe: fakes.describe,
      arabicGate: standInArabic, catalogue: 'CATALOGUE',
      designer: fakes.designer, talkAsk: fakes.talkAsk } });
  return { ...run, tick: () => { now += MINUTE; return run.tick(); } };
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
  for (let i = 0; i < 60 && idle < 4; i++) {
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
async function realWriter(records, say, dir) {
  const facts = await records.get('social-facts', `${C}/${O}`);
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

/** Every row still held, one line each. */
function heldRows(folder, say) {
  const all = fs.readdirSync(folder, { recursive: true }).map(String)
    .filter((f) => /(held|order)\.json$/.test(f));
  for (const f of all) {
    const v = JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8'));
    const rows = Array.isArray(v) ? v : v.approvals ?? [];
    for (const r of rows.filter((x) => x?.kind === 'held')) {
      say(`ROW ${String(r.matter).slice(0, 80)} | `
        + String(r.why).slice(0, 300));
    }
  }
}

/** A person's one go-on on every held row, as the runner carries it. */
async function goOn(folder, say) {
  const { releasePiece } = await import('./social-held.mjs');
  const files = fs.readdirSync(folder, { recursive: true }).map(String)
    .filter((f) => /(^|\/)(held|order)\.json$/.test(f));
  for (const f of files) {
    const file = path.join(folder, f);
    const v = JSON.parse(fs.readFileSync(file, 'utf8'));
    const rows = Array.isArray(v) ? v : v.approvals ?? [];
    // the folder a list speaks for, as the runner reads it
    const own = path.dirname(file);
    const dir = path.basename(own) === 'people' ? path.dirname(own) : own;
    for (const r of rows.filter((x) => x?.kind === 'held')) {
      say(`  go-on: ${r.matter}`);
      await releasePiece(dir, r.order,
        { matter: r.matter, words: 'Go on.', by: 'operator' });
    }
  }
}

/** Whether the whole order was delivered; `say` takes each line. */
export async function rehearse(say) {
  const folder = process.env.ORDER_DIR
    ? path.join(process.env.ORDER_DIR, 'order')
    : fs.mkdtempSync(path.join(os.tmpdir(), 'rehearsal-'));
  fs.mkdirSync(folder, { recursive: true });
  const fakes = standIns();
  say('Social order 1, rehearsal on stand-ins (nothing spent or posted)');
  say('Posts and carousels are laid out per order (stand-in designer,');
  say('real renderer); the held design families are not used.');
  say('No publisher or social account is configured.');
  if (process.env.PRESS) await goOn(folder, say);
  const run = await setup(folder, fakes, say);
  const rec = await drive(run, say);
  await report(run, rec, fakes, say);
  heldRows(folder, say);
  handedOver(folder, rec, say);
  await realWriter(run.records, say, folder);
  const good = Boolean(rec.delivered) && rec.pieces.length === OWN.count
    && rec.pieces.every((p) => p.status === 'approved');
  say(good ? 'RESULT: every piece approved and handed over.'
    : 'RESULT: NOT delivered.');
  return good;
}

