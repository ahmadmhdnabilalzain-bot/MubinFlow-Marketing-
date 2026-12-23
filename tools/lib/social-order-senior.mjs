// The senior seat's reading of a finished piece, and the writer's answer
// to what it returns, by the approval matrix.
import { HeldPiece } from './social-held.mjs';
import path from 'node:path';
import { approve } from './approval-run.mjs';
import { receiptFaults } from './social-receipt.mjs';
import { jobDir } from './social-pictures.mjs';
import {
  filesOf, isFilm, motionReasons, sameMotion, seatFacts
} from './social-film.mjs';
import {
  fileSheet, missingReasons, pictureReasons
} from './plan-trace-seams.mjs';
import { designerNotes } from './social-order-design.mjs';
import { asImages, socialLook } from './seat-eyes.mjs';
import { MOTION_ROLE } from './motion-gemini.mjs';
import { filmLanguageFaults, strayArabic } from './social-languages.mjs';
import { piecePictures, usesLayout } from './social-layout-seam.mjs';
import { bareCarousel, dropsSlides } from './social-order-picture.mjs';
import { sameScript } from './social-order-script.mjs';
import { keyNow } from './social-folder-owner.mjs';
import { SCRIPT_KEPT, DESIGNED, roundOf } from './social-order-kept.mjs';

export function seniorSeam(k) {
  const {
    jobsRoot, catalogue, motion, describe, describePicture, wishFaults,
    watchFor, agents, jobOf, door, matrix, names, dir, written, briefOf,
    langsOf, gated, lay, redesign, asWritten, keep, seenBy, designed,
    madeFilm, clientFiles,
  } = k;
  return {
    async senior(c, o, p) {
      const b = await briefOf(c, o);
      let cur = { ...written(c, o, p.id), caption: p.caption };
      let now = await asWritten(c, o, cur, p);
      let film = p.film;
      let reasons = [];
      let sheet;
      // judged again as drawn: a wish may be newer than the piece
      const broken = await wishFaults?.(c, o, cur) ?? [];
      if (broken.length) return { ok: false, reasons: broken };
      const notes = await watchFor?.() ?? [];
      const seatBrief = notes.length ? { ...b, watchFor: notes } : b;
      const ask = async (i) => {
        if (i.kind === 'consult') return { stance: 'approve',
          reasons: [] };
        // the seat sees the post's picture; a film it judges from its
        // written description (made once, reused) and the figures code
        // measured, never frames (fix-seat-film, LEDGER 4or)
        const facts = await seatFacts(dir(c, o), film, (file) => describe(
          file, { usage: { job: jobOf(o), step: 'social-describe',
            role: MOTION_ROLE, order: keyNow(o), service: 'social-content',
            root: jobsRoot } }), cur);
        sheet = fileSheet(dir(c, o), p.id, facts) ?? sheet;
        // a shot of the plan the film does not show returns the piece
        const bad = [...missingReasons(facts), ...await pictureReasons({
          describePicture, w: cur, file: path.join(dir(c, o),
            `${p.id}.png`), film })];
        if (bad.length) return { verdict: 'return', reasons: (reasons = bad) };
        const pics = piecePictures(dir(c, o), now).flatMap((picture) =>
          asImages(socialLook({ picture })));
        const read = await seenBy(c, o, cur, pics);
        const a = await door('social-seat', i.seat, c, o,
          () => agents.seat(seatBrief, read, i.seat, facts, pics));
        if (!a.ok) reasons = a.reasons;
        return a.ok ? { verdict: 'approve', reasons: ['read and passed'] }
          : { verdict: 'return', reasons: a.reasons };
      };
      // a returned post goes back to the writer before the seat reads it
      // again: the matrix's own rework step, not the same text twice
      const rework = async (_artifact, why) => {
        // words the client reads first: theirs to change, not ours
        if (b.wordsFirst && !isFilm(cur)) return;
        const w = await door('social-repair', 'copywriter', c, o,
          () => agents.repair(b, cur, why, catalogue));
        const was = cur;
        try { cur = await gated(c, o, w); } catch (e) {
          reasons = [String(e.message)];
          return;
        }
        const bad = [...await motionReasons(cur, motion,
          await clientFiles(c, o)),
          ...filmLanguageFaults(cur, await langsOf(c, o)),
          ...strayArabic(cur, await langsOf(c, o)),
          ...(sameScript(was, cur, b.wordsFirst) ? [] : [SCRIPT_KEPT])];
        if (bad.length) { cur = was; reasons = bad; return; }
        cur = await designed(c, o, cur, p.request, p.id, '', true);
        // a stop from here on is taken up with this text (see `revise`)
        if (p.request && DESIGNED.has(cur.kind)) cur.answers = roundOf(p);
        // what the judge said reaches the designer, not only the writer
        if (lay && usesLayout(cur)) cur.design = { ...cur.design,
          notes: designerNotes(why, p.request) };
        if (dropsSlides(was, cur)) {
          reasons = [bareCarousel(cur)];
          cur = was;
          return;
        }
        try { await keep(c, o, p.id, cur); } catch (e) {
          if (!(e instanceof HeldPiece)) throw e;
          [reasons, cur] = [e.reasons, was];
          return;
        }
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
      // a piece whose calls opened no guide is not shown (4zt): it goes
      // back to be made again through the flow
      const bare = receiptFaults({ dir: jobDir(jobsRoot, jobOf(o)),
        keepIn: dir(c, o), piece: p.id });
      if (bare.length) return { ok: false, reasons: bare };
      return r.status === 'signed-off' ? { ok: true, piece: { ...now,
        caption: cur.caption, ...(cur.left ? { left: cur.left } : {}),
          files: film ? filesOf(p.id, film)
          : now.files, ...(film ? { film: sheet ? { ...film,
          planSheet: sheet } : film } : {}) } }
        : { ok: false, reasons };
    },
  };
}
