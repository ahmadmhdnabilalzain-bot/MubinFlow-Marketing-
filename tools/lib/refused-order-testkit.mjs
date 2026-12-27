// One picture order under `root`, with a fake seller and seats that refuse
// every take.
import fs from 'node:fs';
import path from 'node:path';
import { fakeFal, submits } from './paid-kill-fal.mjs';
import { seed } from './paid-kill-roads.mjs';
import { pictureOrStandIn } from './social-pictures.mjs';
import { openRows } from './held-rows.mjs';
import { releaseRow } from './talk-release.mjs';
import { refusingSeat } from './refusing-seat-testkit.mjs';
import { coverTalk, freeTalk } from './social-talk-free.mjs';
import { config } from './gen-loop-testkit.mjs';
import { jobDir } from './usage.mjs';

export const JOB = 'INT-kill';

export function orderAt(root) {
  Object.assign(process.env, { FAL_KEY: 'stand-in', MF_JOBS_ROOT: root,
    MARKETING_PAID_JOBS: path.join(root, 'paid'), ORDER_DIR: root });
  if (!fs.existsSync(path.join(root, 'internal', JOB))) seed(root, JOB);
  const log = path.join(root, 'fal.log');
  const seller = fakeFal(log);
  globalThis.fetch = async (url, o = {}) => {
    const g = await seller({ url: String(url), method: o.method ?? 'GET' });
    return new Response(g.body, { status: g.status, headers: g.headers });
  };
  const dir = jobDir(root, JOB);
  const seat = refusingSeat(root, JOB);
  const make = (id) => pictureOrStandIn({ prompt: `A loaf for ${id}`,
    job: JOB, piece: `${id} cover`, dir, ratio: '4:5',
    ask: seat, config: config(false),
    read: async () => ({ people: false, under21: false, why: '' }),
    look: async () => ({ ok: true }) });
  return { root, dir, make, sends: () => submits(log),
    // a go-on on each row of a send whose answer was lost
    release: async () => {
      const file = path.join(dir, 'order.json');
      const lost = openRows(file, JOB)
        .filter((r) => /answer lost/.test(r.why));
      for (const r of lost) {
        await releaseRow(file, JOB, { matter: r.matter,
          by: 'account-manager', words: 'Looked at the list: go on.' });
      }
      return lost.length;
    },
    cover: (id) => coverTalk({ folder: dir, job: JOB, id }),
    press: (id) => freeTalk({ folder: dir, job: JOB, id }) };
}
