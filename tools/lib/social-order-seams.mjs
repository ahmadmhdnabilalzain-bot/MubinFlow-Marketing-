// The social order's doors to the rest of the product (LEDGER 4rr, 4rs,
// 4sg, 4ry): the copywriter and the creative director on the runner
// (a model), pictures by Nano Banana 3 on fal, the senior matrix of
// org/approvals.json for the copy, and the delivery zip in the durable
// zip folder. The pieces and their pictures are kept under `base`
// (pieces/<client>/<order>/), so the client's screen can show them.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { approve } from './approval-run.mjs';
import { loadApprovals } from './approvals.mjs';
import { pictureOrStandIn, jobDir } from './social-pictures.mjs';
import { withUsage, writeCap } from './usage.mjs';
import { gateClientText } from './owner-terms-gate.mjs';
import { contentZip } from '../../apps/web/src/server/content-zip.ts';
// The job calls deliver only once the order is paid (never before).
const afterPayment = true;
import { keepZip } from '../../apps/web/src/server/zip-store.ts';

const root = new URL('../../', import.meta.url).pathname;
const DAY = 86_400_000;

/** The next `n` working days (Monday to Friday, the UAE week) from
 * `at`, every second day, starting two days on. */
export function postingDays(at, n) {
  const out = [];
  let t = Date.parse(at) + 2 * DAY;
  while (out.length < n) {
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) { out.push(new Date(t).toISOString()
      .slice(0, 10)); t += 2 * DAY; } else t += DAY;
  }
  return out;
}

/** The signed brief the knowledge door reads for an order (LEDGER 4sk,
 * 4su): the brief the client confirmed after the read-back, as the
 * signed-off document the door's briefOf accepts. Written once. */
export function writeBrief(jobsRoot, order, brief, date) {
  const file = path.join(jobsRoot, order, 'docs', 'client-brief.json');
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ envelope: { status: 'signed-off',
    version: 1, date, signOff: { by: 'account-manager', date },
    clientApproval: { name: brief.business, role: 'client-owner', date,
      proof: 'read-back confirmed' } }, body: brief }, null, 1));
}

/** The social order's seams. Every model call goes through the door:
 * it is made under the order's job, step, role and order id, so the
 * usage line records the rules and the brief it carried. */
/** The post copy leaves the writer only when it keeps the owner terms
 * (the one gate of every client-facing text, `post-copy`); a refused
 * post is thrown, never kept, shown or sent. English and Arabic. */
export function gateCopy(w) {
  gateClientText(w.caption.en, 'post-copy');
  gateClientText(w.caption.ar, 'post-copy');
  return w;
}

export function socialSeams({ agents, briefOf, base, platform, job,
  jobsRoot, capUsd = 3 }) {
  const jobOf = typeof job === 'function' ? job : () => job;
  const door = async (step, role, c, o, fn) => {
    writeCap(jobDir(jobsRoot, jobOf(o)), capUsd);
    writeBrief(jobsRoot, o, await briefOf(c, o),
      new Date().toISOString().slice(0, 10));
    return withUsage({ job: jobOf(o), step, role, order: o,
      service: 'social-content', root: jobsRoot }, fn);
  };
  const matrix = loadApprovals(root);
  const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
  const names = org.agents.map((a) => a.id);
  const dir = (c, o) => path.join(base, 'pieces', c, o);
  const sidecar = (c, o, id) => path.join(dir(c, o), `${id}.json`);
  const written = (c, o, id) => JSON.parse(fs.readFileSync(
    sidecar(c, o, id), 'utf8'));
  const picture = async (c, o, id, w) => {
    const r = await pictureOrStandIn({ prompt: w.picture, ratio: '4:5',
      job: jobOf(o), dir: jobDir(jobsRoot, jobOf(o)) });
    fs.writeFileSync(path.join(dir(c, o), `${id}.png`), r.bytes);
    return r;
  };
  const keep = (c, o, id, w) => {
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.writeFileSync(sidecar(c, o, id), JSON.stringify(w));
  };
  const asPiece = (id, w, r) => ({ id, kind: w.kind, platform: w.platform,
    day: w.day, caption: w.caption, files: [`${id}.png`],
    standIn: r.standIn });
  return {
    async makeSet(c, o, n, at) {
      try {
        const ws = await door('social-write', 'copywriter', c, o,
          async () => agents.write(await briefOf(c, o), postingDays(at,
            n), platform));
        const pieces = [];
        for (const [i, w] of ws.entries()) {
          const id = `p${i + 1}`;
          keep(c, o, id, gateCopy(w));
          pieces.push(asPiece(id, w, await picture(c, o, id, w)));
        }
        return { ok: true, pieces };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    async senior(c, o, p) {
      const b = await briefOf(c, o);
      let cur = { ...written(c, o, p.id), caption: p.caption };
      let reasons = [];
      const ask = async (i) => {
        if (i.kind === 'consult') return { stance: 'approve',
          reasons: [] };
        const a = await door('social-seat', i.seat, c, o,
          () => agents.seat(b, cur, i.seat));
        if (!a.ok) reasons = a.reasons;
        return a.ok ? { verdict: 'approve', reasons: ['read and passed'] }
          : { verdict: 'return', reasons: a.reasons };
      };
      // a returned post goes back to the writer before the seat reads it
      // again: the matrix's own rework step, not the same text twice
      const rework = async (_artifact, why) => {
        const w = await door('social-repair', 'copywriter', c, o,
          () => agents.repair(b, cur, why));
        try { cur = gateCopy(w); } catch (e) {
          reasons = [String(e.message)];
          return;
        }
        keep(c, o, p.id, cur);
      };
      const r = await approve({ artifact: 'copy-deliverable', matrix,
        agents: names, ask, rework });
      return r.status === 'signed-off' ? { ok: true,
        piece: { ...p, caption: cur.caption } } : { ok: false, reasons };
    },
    async repair(c, o, p, reasons) {
      const w = await door('social-repair', 'copywriter', c, o,
        async () => agents.repair(await briefOf(c, o), {
          ...written(c, o, p.id), caption: p.caption }, reasons));
      keep(c, o, p.id, gateCopy(w));
      return { ...p, caption: w.caption };
    },
    async revise(c, o, p, request) {
      const old = written(c, o, p.id);
      const w = await door('social-revise', 'copywriter', c, o,
        async () => agents.revise(await briefOf(c, o),
          { ...old, caption: p.caption }, request));
      keep(c, o, p.id, gateCopy(w));
      const again = w.picture !== old.picture
        ? await picture(c, o, p.id, w) : { standIn: p.standIn };
      return { ...asPiece(p.id, w, again), day: p.day };
    },
    async deliver(c, o, pieces) {
      const z = contentZip({ paid: afterPayment, pieces: pieces.map((p) => ({
        date: p.day, platform: p.platform, caption: p.caption.en,
        captionAr: p.caption.ar, files: p.files.map((f) => ({ name: f,
          bytes: fs.readFileSync(path.join(dir(c, o), f)),
          standIn: p.standIn })) })) });
      if (!z.ok) return { ok: false, message: z.reason };
      return { ok: true, ref: keepZip(c, z.zip), sha256: createHash(
        'sha256').update(z.zip).digest('hex'), bytes: z.zip.length };
    },
  };
}
