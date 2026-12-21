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
import { REAL, filesOf, isFilm, makeFilm, motionReasons,
  sameMotion, seatFacts } from './social-film.mjs';
import { withUsage, writeCap } from './usage.mjs';
import { makeGenFilm } from './social-genfilm.mjs';
import { gateClientText } from './owner-terms-gate.mjs';
import { designReasons, finishPost, gateDesign, peopleFrames }
  from './social-order-design.mjs';
import { makeDesign } from './social-design.mjs';
import { defaultBrand, normaliseDesign } from './social-design-spec.mjs';
import { seedLines, winnersOf } from './social-winners.mjs';
import { asImages, socialLook } from './seat-eyes.mjs';
import { describeFilm, MOTION_ROLE } from './motion-gemini.mjs';
import { contentZip } from '../../apps/web/src/server/content-zip.ts';
// The job calls deliver only once the order is paid (never before).
const afterPayment = true;
import { keepZip } from '../../apps/web/src/server/zip-store.ts';
import { checkHashtags } from
  '../../packages/worker-service/src/social-hashtags.ts';
import { formWords, mixOf, slotsOf } from
  '../../packages/worker-service/src/social-calendar.ts';
import { inParallel } from './parallel.mjs';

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

/** How many pieces of the month are made at once (LEDGER 4wm). */
const PARALLEL = 6;

/** The package form a written piece is made as (4wm). */
const formOfWritten = (w) => isFilm(w)
  ? (w.film !== undefined ? 'cinematic' : 'motion')
  : w.kind === 'carousel' ? 'carousel' : 'static';

/** The words the copywriter is given to choose hashtags from. */
const basisOf = (b) => ({ business: b.business, sector: b.sector,
  words: String(b.goals ?? '').split(/[^\p{L}\p{N}]+/u)
    .filter((x) => x.length > 3) });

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
  gateDesign(w.design);
  return w;
}

const sameDesign = (a, b) => JSON.stringify(a.design ?? null)
  === JSON.stringify(b.design ?? null);

export function socialSeams({ agents, briefOf, base, platform, job,
  jobsRoot, capUsd = 3, catalogue, motion = REAL,
  pictures = pictureOrStandIn, describe = describeFilm, genPorts,
  proof = false, brandOf, performanceOf, draw = makeDesign, trial,
  peopleDoor, metric, hashtags = false }) {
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
  const brandFor = async (c, o) => (await brandOf?.(c, o))
    ?? defaultBrand((await briefOf(c, o)).business);
  // (on in the production wiring) hashtags are checked in words;
  // faults go back to the copywriter twice, then the piece is refused
  const tagged = async (c, o, w) => {
    if (!hashtags) return w;
    let cur = w;
    const b = await briefOf(c, o);
    for (let tries = 0; ; tries++) {
      const v = checkHashtags(cur.hashtags, cur.platform, basisOf(b));
      if (v.ok) return { ...cur, hashtags: v.tags };
      if (tries === 2) throw new Error(`the hashtags for ${cur.day} `
        + `are refused: ${v.faults.join(' ')}`);
      cur = gateCopy(await door('social-repair', 'copywriter', c, o,
        async () => agents.repair(b, cur, v.faults.map(
          (x) => `hashtags: ${x}`), catalogue)));
    }
  };
  // the picture, then its layout: `pre` is a picture already in hand
  const picture = async (c, o, id, w, pre) => {
    const r = pre ?? await pictures({ prompt: w.picture,
      ratio: isFilm(w) ? '9:16' : '4:5', job: jobOf(o),
      dir: jobDir(jobsRoot, jobOf(o)) });
    const f = await finishPost({ id, w, r, dir: dir(c, o), draw,
      brand: await brandFor(c, o), proof,
      business: (await briefOf(c, o)).business });
    return { ...r, ...f, bytes: r.bytes };
  };
  const artOf = (c, o, id, p) => {
    const art = path.join(dir(c, o), `${id}-art.png`);
    return { bytes: fs.readFileSync(fs.existsSync(art) ? art
      : path.join(dir(c, o), `${id}.png`)), standIn: p.standIn };
  };
  // a changed design is laid again over the picture already made
  const redesign = async (c, o, id, w, old, p) => {
    if (sameDesign(w, old)) return p;
    const r = await picture(c, o, id, w, artOf(c, o, id, p));
    return { ...p, files: r.files, design: designOf(w, r) };
  };
  const designOf = (w, r) => r.design
    ?? (w.designSkipped ? { skipped: w.designSkipped } : undefined);
  const keep = (c, o, id, w) => {
    fs.mkdirSync(dir(c, o), { recursive: true });
    fs.writeFileSync(sidecar(c, o, id), JSON.stringify(w));
  };
  const asPiece = (id, w, r, film) => ({ id, kind: w.kind,
    platform: w.platform, day: w.day, caption: w.caption,
    form: formOfWritten(w),
    ...(w.hashtags ? { hashtags: w.hashtags } : {}),
    files: film ? filesOf(id, film) : r.files ?? filesOf(id),
    standIn: r.standIn,
    ...(designOf(w, r) ? { design: designOf(w, r) } : {}),
    ...(film ? { film } : {}) });
  // a post's design is vetted before any picture is paid for: faults go
  // back to the writer twice, then the post stays a plain picture
  const designed = async (c, o, w0) => {
    let cur = w0.design ? { ...w0, design: normaliseDesign(w0.design) }
      : w0;
    const b = await briefOf(c, o);
    for (let tries = 0; ; tries++) {
      const why = cur.kind === 'post' || !cur.design
        ? await designReasons(cur, { proof, brand: await brandFor(c, o),
          business: b.business, trial })
        : ['only a post carries `design`'];
      if (!why.length) return cur;
      if (tries === 2) return { ...cur, design: undefined,
        designSkipped: why };
      cur = gateCopy(await door('social-repair', 'copywriter', c, o,
        async () => agents.repair(b, cur, why.map((x) => `design: ${x}`),
          catalogue)));
      if (cur.design) cur = { ...cur, design: normaliseDesign(cur.design) };
    }
  };
  // a motion the studio would refuse goes back to the writer with the
  // reasons (twice at most), before any picture or render is made
  const vetted = async (c, o, w) => {
    let cur = w;
    for (let tries = 0; ; tries++) {
      const why = await motionReasons(cur, motion);
      if (!why.length) return cur;
      if (tries === 2) throw new Error(`the ${cur.kind} for ${cur.day} `
        + `cannot be made as a video: ${why.join('; ')}`);
      cur = gateCopy(await door('social-repair', 'copywriter', c, o,
        async () => agents.repair(await briefOf(c, o), cur,
          why.map((x) => `motion: ${x}`), catalogue)));
    }
  };
  const platePng = (c, o, id) => fs.readFileSync(path.join(dir(c, o),
    `${id}.png`));
  // a `film` ask is made by the generated film (soc-film): its doors
  // are the real ones unless `genPorts(c, o, dir)` gives a test's own
  const gen = (c, o) => async (a) => makeGenFilm({ ...a, d: genPorts
    ? await genPorts(c, o, a.dir) : await realPorts(c, o, a.dir) });
  const realPorts = async (c, o, d) => (await import(
    './social-genfilm-ports.mjs')).genFilmPorts({ job: jobOf(o), jobsRoot,
    dir: d, via: 'loop', capUsd,
    brief: { ...await briefOf(c, o), order: o } });
  const filmOf = (c, o, id, w, plate) => makeFilm({ w, id, mp: motion,
    plate: plate ?? platePng(c, o, id), dir: dir(c, o),
    gen: gen(c, o) });
  // a render the studio refuses (a contrast the page cannot show) goes
  // back to the writer with the refusal in words, twice at most, like a
  // motion refused before the render: the writer changes the colours
  const madeFilm = async (c, o, id, w0, plate) => {
    let w = w0;
    for (let tries = 0; ; tries++) {
      const film = await filmOf(c, o, id, w, plate);
      if (!film?.error || tries === 2) return { w, film };
      w = await vetted(c, o, gateCopy(await door('social-repair',
        'copywriter', c, o, async () => agents.repair(await briefOf(c, o),
          w, [`motion: the studio refused the render: ${film.error}`],
          catalogue))));
      keep(c, o, id, w);
    }
  };
  return {
    async makeSet(c, o, n, at, firstDay, mix) {
      try {
        // the winners step: what the client's earlier posts earned
        // seeds the writer's brief (traits only)
        const win = await winnersOf(await performanceOf?.(c, o), { metric });
        if (win) keep(c, o, 'winners', win);
        // the month's days and forms from the client's first day
        const plan = firstDay ? slotsOf(firstDay, mixOf(n, mix), n) : null;
        const days = plan ? plan.map((x) => x.day) : postingDays(at, n);
        const ws = await door('social-write', 'copywriter', c, o,
          async () => agents.write(await briefOf(c, o), days, platform,
            catalogue, seedLines(win), plan?.map((x) => formWords(x.form))));
        const made = await inParallel(ws, PARALLEL, async (w0) => tagged(c,
          o, await designed(c, o, await vetted(c, o, gateCopy(w0)))));
        const b = await briefOf(c, o);
        // one invented character across the posts that show a person
        const people = await peopleFrames({ ws: made, business: b.business,
          order: o, job: jobOf(o), dir: jobDir(jobsRoot, jobOf(o)),
          door: peopleDoor });
        // every piece of the month is made at once, up to the limit
        const pieces = await inParallel(made, PARALLEL, async (w, i) => {
          const id = `p${i + 1}`;
          keep(c, o, id, gateCopy(w));
          const r = await picture(c, o, id, w, people[i]);
          const m = await madeFilm(c, o, id, w, r.bytes);
          return asPiece(id, m.w, r, m.film);
        });
        return { ok: true, pieces, ...(win ? { winners: win } : {}) };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    async senior(c, o, p) {
      const b = await briefOf(c, o);
      let cur = { ...written(c, o, p.id), caption: p.caption };
      let now = p;
      let film = p.film;
      let reasons = [];
      const ask = async (i) => {
        if (i.kind === 'consult') return { stance: 'approve',
          reasons: [] };
        // the seat sees the post's picture; a film it judges from its
        // written description (made once, reused) and the figures code
        // measured, never frames (fix-seat-film, LEDGER 4or)
        const facts = await seatFacts(dir(c, o), film, (file) => describe(
          file, { usage: { job: jobOf(o), step: 'social-describe',
            role: MOTION_ROLE, order: o, service: 'social-content',
            root: jobsRoot } }));
        const pics = asImages(socialLook({ picture: path.join(dir(c, o),
          `${p.id}.png`) }));
        const a = await door('social-seat', i.seat, c, o,
          () => agents.seat(b, cur, i.seat, facts, pics));
        if (!a.ok) reasons = a.reasons;
        return a.ok ? { verdict: 'approve', reasons: ['read and passed'] }
          : { verdict: 'return', reasons: a.reasons };
      };
      // a returned post goes back to the writer before the seat reads it
      // again: the matrix's own rework step, not the same text twice
      const rework = async (_artifact, why) => {
        const w = await door('social-repair', 'copywriter', c, o,
          () => agents.repair(b, cur, why, catalogue));
        const was = cur;
        try { cur = gateCopy(w); } catch (e) {
          reasons = [String(e.message)];
          return;
        }
        const bad = await motionReasons(cur, motion);
        if (bad.length) { cur = was; reasons = bad; return; }
        cur = await designed(c, o, cur);
        keep(c, o, p.id, cur);
        now = await redesign(c, o, p.id, cur, was, now);
        if (isFilm(cur) && !sameMotion(cur, was)) {
          // a render the studio refuses goes back to the writer, as in
          // the first make (madeFilm), not onto the piece as an error
          const m = await madeFilm(c, o, p.id, cur);
          cur = m.w;
          film = m.film;
        }
      };
      const r = await approve({ artifact: 'copy-deliverable', matrix,
        agents: names, ask, rework });
      return r.status === 'signed-off' ? { ok: true, piece: { ...now,
        caption: cur.caption, files: film ? filesOf(p.id, film)
          : now.files, ...(film ? { film } : {}) } }
        : { ok: false, reasons };
    },
    async repair(c, o, p, reasons) {
      const old = written(c, o, p.id);
      const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
        gateCopy(await door('social-repair', 'copywriter', c, o, async () =>
          agents.repair(await briefOf(c, o), { ...old, caption: p.caption },
            reasons, catalogue))))));
      keep(c, o, p.id, w);
      // a render the studio refuses goes back to the writer (madeFilm)
      const made = isFilm(w) && !sameMotion(w, old)
        ? await madeFilm(c, o, p.id, w) : { w, film: p.film };
      const { film } = made;
      const now = await redesign(c, o, p.id, made.w, old, p);
      return { ...now, caption: made.w.caption, files: film
        ? filesOf(p.id, film) : now.files, ...(film ? { film } : {}) };
    },
    async revise(c, o, p, request) {
      const old = written(c, o, p.id);
      const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
        gateCopy(await door('social-revise', 'copywriter', c, o, async () =>
          agents.revise(await briefOf(c, o), { ...old, caption: p.caption },
            request, catalogue))))));
      keep(c, o, p.id, w);
      const fresh = w.picture !== old.picture;
      const again = fresh ? await picture(c, o, p.id, w)
        : { standIn: p.standIn, ...(sameDesign(w, old) ? { files:
          p.files, design: p.design } : await (async () => {
          const q = await redesign(c, o, p.id, w, old, p);
          return { files: q.files, design: q.design };
        })()) };
      const remake = isFilm(w) && (again.bytes || !sameMotion(w, old));
      const made = remake ? await madeFilm(c, o, p.id, w, again.bytes)
        : { w, film: isFilm(w) ? p.film : undefined };
      return { ...asPiece(p.id, made.w, again, made.film), day: p.day };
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
