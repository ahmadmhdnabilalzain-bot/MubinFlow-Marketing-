// What a client's word, or a person of our team, does to a kept piece:
// repaired, reworded, directed, changed, drawn again and delivered.
import { coverTalk, freeTalk } from './social-talk-free.mjs';
import { folderTalkProblems } from './talk-gate.mjs';
import { doorsOf, personOf } from './social-scenes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { jobDir } from './social-pictures.mjs';
import { heldKeptFilm } from './social-film-kept.mjs';
import { filmParts } from './paid-film-parts.mjs';
import { filesOf, isFilm, sameMotion } from './social-film.mjs';
import { designerNotes } from './social-order-design.mjs';
import { contentZip } from '../../apps/web/src/server/content-zip.ts';
import { keepZip } from '../../packages/worker-service/src/zip-store.ts';
import { lostCaptions, namesOf } from './social-languages.mjs';
import { usesLayout } from './social-layout-seam.mjs';
import { bareCarousel, dropsSlides } from './social-order-picture.mjs';
import { directStep, reworded } from './social-direct.mjs';
import { talkProblems } from './talks.mjs';
import { lockStep } from './social-lock.mjs';
import { pieceMade } from './social-order-design.mjs';
import { sameScript, scriptOf } from './social-order-script.mjs';
import {
  SCRIPT_KEPT, DESIGNED, roundOf, sameDesign
} from './social-order-kept.mjs';

// The job calls deliver only once the order is paid (never before).
const afterPayment = true;

export function clientSeams(k) {
  const {
    jobsRoot, catalogue, directAsk, lockSeat, agents, jobOf, door, dir,
    written, mem, briefOf, brandFor, langsOf, gated, lay, tagged, whoOf,
    doorOf, pictured, redesign, keep, asPiece, buyerLook, designed, vetted,
    madeFilm, rewritten, reviewed, talksOf, talkSay, filmOf,
    picture, artOf, designOf,
  } = k;
  return {
    // what the paid door holds for this film goes by the piece's own row
    async parts(c, o, id, how, answer) {
      const at = { folder: jobDir(jobsRoot, jobOf(o)), job: jobOf(o), id };
      // the row's go-on also reopens the judge's talk on this picture
      if (how === 'free') await freeTalk(at);
      if (how === 'covered') {
        coverTalk(at);
        return true;
      }
      return filmParts({ ...at, how, answer });
    },
    // a piece held for a missing part is made again as written: no writer
    // is asked, and what is kept and paid for is used again
    async remake(c, o, p) {
      const w = written(c, o, p.id);
      if (!isFilm(w)) {
        // every slide is drawn again over the kept art: nothing bought
        // a design that failed left no art: the kept take is laid again
        const { got: r } = await pieceMade(() => picture(c, o, p.id, w,
          p.design?.failed ? undefined : artOf(c, o, p.id, p)));
        return r ? { ...p, files: r.files, design: designOf(w, r) } : p;
      }
      const film = await filmOf(c, o, p.id, w);
      return { ...p, film, files: filesOf(p.id, film) };
    },
    async repair(c, o, p, reasons) {
      const lost = isFilm(p) && heldKeptFilm(dir(c, o), jobOf(o), p.id);
      if (lost) return { ...p, film: lost };
      const old = written(c, o, p.id);
      const w = await tagged(c, o, await designed(c, o, await vetted(c, o,
        await gated(c, o, await door('social-repair', 'copywriter', c, o,
          async () => agents.repair(await briefOf(c, o),
            { ...old, caption: p.caption }, reasons, catalogue)))),
        undefined, p.id, '', true));
      if (!sameScript(old, w)) throw new Error(`${p.id}: ${SCRIPT_KEPT}`);
      if (dropsSlides(old, w)) throw new Error(bareCarousel(w));
      // why it came back reaches the designer too
      if (lay && usesLayout(w)) w.design = { ...w.design,
        notes: designerNotes(reasons, p.request) };
      await keep(c, o, p.id, w);
      // a render the studio refuses goes back to the writer (madeFilm)
      const made = isFilm(w) && !sameMotion(w, old)
        ? await madeFilm(c, o, p.id, w) : { w, film: p.film };
      const { film } = made;
      const now = await redesign(c, o, p.id, made.w, old, p);
      return { ...now, caption: made.w.caption, files: film
        ? filesOf(p.id, film) : now.files, ...(film ? { film } : {}),
        left: made.w.left };
    },
    // the words of a change and nothing else: no picture is paid for, and
    // the change takes them up as they stand (4zd)
    // the pictures are directed anew and every word stays (4zd)
    async say(c, o, p, change) {
      // words typed by the lead are not the writer's
      const next = { ...reworded(written(c, o, p.id), change),
        seat: 'lead' };
      await keep(c, o, p.id, { ...next, answers: roundOf(p) });
      return next;
    },
    async lock(c, o, p, take) {
      const w = written(c, o, p.id);
      const base = personOf(w, await whoOf(c, o));
      // the person in the take is cast by the written fields, as ever
      const who = base && await doorsOf(doorOf(o), jobDir(jobsRoot,
        jobOf(o))).cast(base, { scene: w.picture,
        fields: w.design.people });
      const next = await lockStep({ w, take, character: who,
        dir: jobDir(jobsRoot, jobOf(o)), model: lockSeat?.model,
        ask: (a) => door('social-lock', 'creative-director', c, o,
          () => lockSeat.ask(a)), say: talkSay(c, o), ...talksOf(c, o) });
      await keep(c, o, p.id, { ...next, answers: roundOf(p) });
      return next;
    },
    async direct(c, o, p, review, base) {
      const w = await directStep({ w: written(c, o, p.id), review, door,
        brief: await briefOf(c, o), brand: await brandFor(c, o), base,
        ...(directAsk ? { ask: directAsk } : {}), c, o, id: p.id,
        ...talksOf(c, o) });
      w.answers = roundOf(p);
      await keep(c, o, p.id, w);
      return w;
    },
    // what the buyer says of the words as they are kept now
    async read(c, o, p) {
      return buyerLook(c, o, written(c, o, p.id), await briefOf(c, o));
    },
    async draft(c, o, p, review = '', fresh = false, cover = '',
      only = []) {
      // asked again, the words are written anew; a review mends the kept
      // ones, its idea and cover line accepted (4zd)
      const { w } = review && !fresh ? await reviewed(c, o, p,
        review, cover, only)
        : await rewritten(c, o, p, review
          ? `${p.request}\nThe lead's review: ${review}` : p.request, true);
      if (DESIGNED.has(w.kind)) w.answers = roundOf(p);
      await keep(c, o, p.id, w);
      return w;
    },
    async revise(c, o, p, request) {
      const lost = isFilm(p) && heldKeptFilm(dir(c, o), jobOf(o), p.id);
      if (lost) return { ...p, film: lost };
      const { old, w, resumed } = await rewritten(c, o, p, request);
      // what was asked reaches the designer, not only the writer
      if (lay && !resumed && DESIGNED.has(w.kind) && w.design) w.design = {
        ...w.design, notes: designerNotes([], request) };
      if (DESIGNED.has(w.kind)) w.answers = roundOf({ ...p, request });
      await keep(c, o, p.id, w);
      // new words or scenes: the client approves them before any render
      if (isFilm(w) && scriptOf(w).en !== scriptOf(old).en) {
        return { ...p, caption: w.caption, rescript: scriptOf(w) };
      }
      const fresh = resumed || w.picture !== old.picture;
      if (dropsSlides(old, w)) throw new Error(bareCarousel(w));
      const again = fresh ? await pictured(c, o, p.id, w)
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
    // the same piece drawn again after our renderer was mended: its words,
    // pictures and design are the kept ones, so nothing is bought
    async redraw(c, o, p) {
      const w = written(c, o, p.id);
      if (!usesLayout(w)) throw new Error(`${p.id} has no kept design`);
      return { files: (await pictured(c, o, p.id, w)).files };
    },
    async deliver(c, o, pieces, _at, notMade) {
      const [main, second] = await langsOf(c, o);
      const lost = pieces.flatMap((p) => lostCaptions(p.caption,
        second ? [main, second] : [main]).map((l) =>
        `${p.id} has no ${namesOf([l])} caption`));
      const open = [...new Set([...talkProblems(talksOf(c, o).filed()),
        ...folderTalkProblems(jobDir(jobsRoot, jobOf(o)), dir(c, o))])];
      if (lost.length || open.length) {
        return { ok: false, message: [...lost, ...open].join('; ') };
      }
      const z = contentZip({ paid: afterPayment, pieces: pieces.map((p) => ({
        date: p.day, platform: p.platform, caption: p.caption[main],
        ...(second ? { captionAr: p.caption[second] } : {}),
        arabic: p.caption.ar !== undefined,
        files: p.files.map((f) => ({ name: f,
          bytes: fs.readFileSync(path.join(dir(c, o), f)),
          standIn: p.standIn })) })), notMade });
      if (!z.ok) return { ok: false, message: z.reason };
      await mem.delivered(c, o, pieces);
      return { ok: true, ref: keepZip(c, z.zip), sha256: createHash(
        'sha256').update(z.zip).digest('hex'), bytes: z.zip.length };
    },
  };
}
