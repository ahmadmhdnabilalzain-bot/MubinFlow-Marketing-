// Runs the seat cases of tools/social-order-seams.test.mjs under tsx
// (the seams import TypeScript) and prints the counts as JSON.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'seams-'));
const AR = /[\u0600-\u06FF]/;
const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  picture: 'Loaves on marble in morning light',
  caption: { en: 'We bring freshly baked goodness your way.',
    ar: 'نخبز لكم كل صباح.' } };

function run({ failFirst }) {
  const calls = { seat: [], repair: 0 };
  let judged = 0;
  const agents = {
    write: async () => [post],
    seat: async (_b, p, who) => { calls.seat.push(who); judged++;
      return failFirst && judged === 1 && !p.caption.en.includes('Bread')
        ? { ok: false, reasons: ['it promises delivery'] } : { ok: true }; },
    repair: async (_b, p) => { calls.repair++;
      return { ...p, caption: { en: 'Bread, ready by 3 pm.',
        ar: p.caption.ar } }; },
    revise: async (_b, p) => p };
  const seams = socialSeams({ agents, base, platform: 'instagram',
    jobsRoot: path.join(base, 'jobs'), job: 'INT-social-t',
    briefOf: async () => ({ business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm' }) });
  return { seams, calls };
}

const out = {};
for (const [name, failFirst] of [['clean', false], ['returned', true]]) {
  const { seams, calls } = run({ failFirst });
  const set = await seams.makeSet('c', 'o-' + name, 1,
    '2026-12-21T08:00:00Z');
  const a = await seams.senior('c', 'o-' + name, set.pieces[0]);
  out[name] = { seatCalls: calls.seat.length, repairs: calls.repair,
    seats: [...new Set(calls.seat)], ok: a.ok,
    en: a.piece?.caption.en, arOk: AR.test(a.piece?.caption.ar ?? '') };
}
console.log(JSON.stringify(out));
