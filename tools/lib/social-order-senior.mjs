// The senior seat's reading of a finished piece, and the writer's answer
// to what it returns, by the approval matrix.
import { atHome } from './talk-home.mjs';
import path from 'node:path';
import { approve } from './approval-run.mjs';
<<<<<<< HEAD
import { talkProblems, talksAt } from './talks.mjs';
import { receiptFaults } from './social-receipt.mjs';
||||||| merged common ancestors
import { talksAt } from './talks.mjs';
import { receiptFaults } from './social-receipt.mjs';
=======
import { talksAt } from './talks.mjs';
>>>>>>> origin/claude/w-fourth-join
import { jobDir } from './social-pictures.mjs';
import { heldKeptFilm } from './social-film-kept.mjs';
import { askedRowsOver, dropRows, heldAt, holdingRedraw, pieceRows,
  redrawDone, redrawOwed, releasePiece }
  from './social-held.mjs';
import {
  filesOf, isFilm, motionReasons, sameMotion, seatFacts
} from './social-film.mjs';
import {
  fileSheet, missingReasons, pictureReasons
} from './plan-trace-seams.mjs';
import { designerNotes } from './social-order-design.mjs';
import { asImages, socialLook } from './seat-eyes.mjs';
import { MOTION_ROLE, MOTION_USE } from './motion-gemini.mjs';
import { filmLanguageFaults, strayArabic } from './social-languages.mjs';
import { piecePictures, usesLayout } from './social-layout-seam.mjs';
import { bareCarousel, dropsSlides } from './social-order-picture.mjs';
import { sameScript } from './social-order-script.mjs';
import { SCRIPT_KEPT, DESIGNED, roundOf } from './social-order-kept.mjs';
<<<<<<< HEAD
import { inRuleStep } from './rule-binding.mjs';
import { STOPPED, withStopLook } from './stop-look.mjs';
import { askFace, faceHeld } from './social-set-face.mjs';
||||||| merged common ancestors
import { inRuleStep } from './rule-binding.mjs';
=======
>>>>>>> origin/claude/w-fourth-join

export function seniorSeam(k) {
  const {
    jobsRoot, catalogue, motion, describe, describePicture, wishFaults,
    watchFor, late, agents, jobOf, door, matrix, names, dir, written, briefOf,
    langsOf, gated, lay, redesign, asWritten, keep, seenBy, designed,
<<<<<<< HEAD
    madeFilm, clientFiles, newFace, filmOf, picture,
  } = k;
  // a post's review is part of its design; a film's is not (4vc)
  const bounded = (c, o, p, fn) => inRuleStep(
    isFilm(written(c, o, p.id)) ? 'film' : 'social-design', fn);
  const seams = {
    async senior(c, o, p, stopped) {
||||||| merged common ancestors
    madeFilm, clientFiles,
  } = k;
  // a post's review is part of its design; a film's is not (4vc)
  const bounded = (c, o, p, fn) => inRuleStep(
    isFilm(written(c, o, p.id)) ? 'film' : 'social-design', fn);
  const seams = {
    async senior(c, o, p) {
=======
    madeFilm, clientFiles,
  } = k;  const seams = {
    async senior(c, o, p) {
>>>>>>> origin/claude/w-fourth-join
      const b = await briefOf(c, o);
      let cur = { ...written(c, o, p.id), caption: p.caption };
      let now = await asWritten(c, o, cur, p);
      let film = p.film;
      let reasons = [];
      let sheet;
      // a set that waits on its two faces buys nothing
      const waits = () => (cur.design?.people
        ? faceHeld(dir(c, o), jobOf(o)) : null);
      if (waits()) return waits();
      // a redraw whose send got no answer is made again, then judged
      const owed = redrawOwed(dir(c, o), jobOf(o), p.id);
      if (owed && owed !== 'due') return owed;
      if (owed) {
        if (isFilm(cur)) film = await filmOf(c, o, p.id, cur);
        else now = await picture(c, o, p.id, cur);
        redrawDone(dir(c, o), p.id);
      }
      // a kept film file that cannot be read is held before any remake
      const lost = isFilm(p) && heldKeptFilm(dir(c, o), jobOf(o), p.id);
      if (lost) {
        return { ok: false, held: true, reasons: [lost.error],
          rows: lost.rows };
      }
      // judged again as drawn: a wish may be newer than the piece
      let broken;
      try { broken = await wishFaults?.(c, o, cur, p.id) ?? []; } catch (e) {
        // no answer on this piece holds it alone, by its row
        if (e.unread !== 'wish-judge') throw e;
        return { ok: false, held: true, reasons: [e.message],
          rows: [e.held] };
      }
      const at = path.join(dir(c, o), `talks-${p.id}.json`);
      const { talks, save } = talksAt(at);
      atHome(talks, { ...heldAt(dir(c, o), p.id), job: jobOf(o) });
      // held on a talk, nothing is made again, whatever else is wrong
      const held = () => (talkProblems(talks).length ? { held: true } : {});
      if (broken.length) {
        return { ok: false, reasons: broken, ...held(),
          ...(held().held ? { rows: pieceRows(dir(c, o), jobOf(o), p.id,
            'account-manager', broken.join('; ')) } : {}) };
      }
      // held at the wish check, it was not made yet: now it is
      if (cur.unmade) {
        const made = await late(c, o, p, stopped);
        // stopped before anything was paid: handed back as it is, and
        // held by the look right before it passes
        if (!made) return { ok: true, piece: p };
        // only its script is new: the client reads it first
        if (made.script) return { ok: true, piece: made };
        p = made;
        now = await asWritten(c, o, cur, p);
        film = p.film;
      }
      const notes = await watchFor?.() ?? [];
      const seatBrief = notes.length ? { ...b, watchFor: notes } : b;
      const ask = async (i) => {
        if (i.kind !== 'review') return k.talkAsk(i, JSON.stringify(cur));
        // the seat sees the post's picture; a film it judges from its
        // written description (made once, reused) and the figures code
        // measured, never frames (fix-seat-film, LEDGER 4or)
        const facts = await seatFacts(dir(c, o), film, (file) => describe(
          file, { usage: { job: jobOf(o), step: 'social-describe',
            role: MOTION_ROLE, use: MOTION_USE,
              order: o, service: 'social-content',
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
        if (!a.ok && a.face === true) {
          const passed = await newFace(c, o, p.id, cur);
          if (passed.length) askFace(dir(c, o), passed);
        }
        return { verdict: a.ok ? 'approve' : 'return', reasons: a.reasons };
      };
      // a returned post goes back to the writer before the seat reads it
      // again: the matrix's own rework step, not the same text twice
      const rework = async (_artifact, why) => {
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
          ...(sameScript(was, cur) ? [] : [SCRIPT_KEPT])];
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
        await keep(c, o, p.id, cur);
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
        agents: names, ask, rework, work: () => cur,
        secondRead: k.secondRead, body: cur, talks, save,
        heldAt: heldAt(dir(c, o), p.id),
        brief: JSON.stringify(b), order: jobOf(o),
        job: jobOf(o), root: k.root });
      // held, by a talk or with none open: a row, so the alarm goes out
      const stop = (why) => ({ ok: false, reasons: why, held: true,
        rows: pieceRows(dir(c, o), jobOf(o), p.id, r.by, why.join('; ')) });
      if (r.why) return stop([r.why]);
      if (r.secondStop) reasons = [`make-second-stop: ${r.by}`, ...reasons];
<<<<<<< HEAD
      // a piece whose calls opened no guide is not shown (4zt): it goes
      // back to be made again through the flow
      const bare = receiptFaults({ dir: jobDir(jobsRoot, jobOf(o)),
        keepIn: dir(c, o), piece: p.id });
      if (bare.length) return { ok: false, reasons: bare, ...held() };
      // a piece with a talk still open, a ruling unmet, is not handed on
      const open = talkProblems(talks);
      if (open.length) return stop(open);
      if (r.status !== 'signed-off') {
        return stop(reasons.length ? reasons : [`${r.by} did not pass it`]);
      }
      dropRows(dir(c, o), jobOf(o), p.id);
      // still marked unmade while the set waits: it is drawn after
      if (waits()) return waits();
      // passed: what was made late is made, and no longer marked unmade
      if (cur.unmade) await keep(c, o, p.id, { ...cur, unmade: undefined });
      return { ok: true, piece: { ...now, caption: cur.caption,
        ...(cur.left ? { left: cur.left } : {}),
        files: film ? filesOf(p.id, film) : now.files,
        ...(film ? { film: sheet ? { ...film, planSheet: sheet }
          : film } : {}) } };
||||||| merged common ancestors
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
=======
      return r.status === 'signed-off' ? { ok: true, piece: { ...now,
        caption: cur.caption, ...(cur.left ? { left: cur.left } : {}),
          files: film ? filesOf(p.id, film)
          : now.files, ...(film ? { film: sheet ? { ...film,
          planSheet: sheet } : film } : {}) } }
        : { ok: false, reasons };
>>>>>>> origin/claude/w-fourth-join
    },
  };
<<<<<<< HEAD
  // everything paid for under the seat looks for a stop first; one that
  // meets it hands the piece back, to be held by the look before it passes
  const judged = (c, o, p, stopped) => holdingRedraw(dir(c, o), jobOf(o),
    p.id, () => withStopLook(stopped, () => bounded(
      c, o, p, () => seams.senior(c, o, p, stopped)))).catch((e) => {
    if (String(e?.message).includes(STOPPED)) return { ok: true, piece: p };
    throw e;
  });
  return { senior: judged,
  release: async (c, o, said) => releasePiece(dir(c, o), jobOf(o), said),
  over: async (c, o) => askedRowsOver(jobDir(jobsRoot, jobOf(o))) };
||||||| merged common ancestors
  return { senior: (c, o, p) => bounded(c, o, p,
    () => seams.senior(c, o, p)) };
=======
  return { senior: (c, o, p) => seams.senior(c, o, p) };
>>>>>>> origin/claude/w-fourth-join
}
