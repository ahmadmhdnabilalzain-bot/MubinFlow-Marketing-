// The script-first doors of the social order (LEDGER 4xa): the month
// plan with every video's full script (length, scene, voice line,
// on-screen text) and no video made; one video made only from its
// approved script; and the writer's own checks on a script the client
// edited. Built over the closure of socialSeams (social-order-seams.mjs),
// so the same writer, vetting, pictures and film maker are used, and the
// plan trace of the made film is held against the same plan the client
// approved. With these present the worker service never calls makeSet.
import { heldKeptFilm } from './social-film-kept.mjs';
import { noTry } from './seat-silence.mjs';
import { isFilm, motionReasons } from './social-film.mjs';
import { gateCopy } from './social-order-text.mjs';
import { filmLanguageFaults, languagesOf, strayArabic }
  from './social-languages.mjs';
import { gateClientText } from './owner-terms-gate.mjs';
import { requiredScriptReasons }
  from '../../packages/engine/src/marketing/ad-script.ts';
import { inParallel } from './parallel.mjs';
import { formOfWritten, PARALLEL } from './social-order-form.mjs';
import { motionWords, takes } from './social-script-words.mjs';
import { passedTakes } from './social-genfilm-prepared.mjs';
import { pieceMade } from './social-order-design.mjs';
import { fileApproval } from './social-script-approval.mjs';
import { assertBriefed } from './social-video-brief.mjs';
import { claimFaults } from './social-positioning.mjs';

const none = (x) => x === undefined || x === '' ? 'none' : x;

function filmLines(film) {
  const shots = takes(film);
  const long = film.seconds ?? shots.reduce((n, s) =>
    n + (s.seconds ?? 0), 0);
  return [`Length: ${long} seconds`, ...shots.flatMap((s, i) => [
    `Shot ${i + 1}${s.seconds ? ` (${s.seconds} seconds)` : ''}: ${s.scene}`,
    `Voice: ${none(s.line)}`, `On-screen text: ${none(s.text)}`])];
}

function motionLines(m) {
  const { family, component, ...rest } = m;
  const words = motionWords(rest);
  return ['Length: set by the motion template',
    `Scene: ${component ?? 'motion'} (${family ?? 'motion'})`,
    'Voice: none', ...(words.length ? words : ['none']).map(
      (w) => `On-screen text: ${w}`)];
}

/** The script a client reads and may edit, from a written video: the
 * length, then each scene, voice line and on-screen text. */
export function scriptOf(w) {
  const lines = w.film ? filmLines(w.film) : motionLines(w.motion ?? {});
  if (w.shape) lines.push(`Shape: ${w.shape}`);
  const text = lines.join('\n');
  return { en: text, ar: text };
}

/** Whether a film's words and scenes stayed as they were; a piece that
 * is no film has no script to keep. */
export const sameScript = (old, w) => !isFilm(old)
  || scriptOf(old).en === scriptOf(w).en;

/** The first sentence of the caption: the hook the plan shows. */
const hookOf = (w) => Object.fromEntries(Object.entries(w.caption)
  .map(([l, t]) => [l, t.split(/(?<=[.!?؟])\s/)[0]]));

const take = (text, label) => [...String(text).matchAll(new RegExp(
  `^${label}: (.*)$`, 'gm'))].map((m) => m[1].trim());

/** Where the revised plan does not say what the client's script says:
 * its voice lines, its on-screen text and its length. [] when it does. */
export function scriptFaults(text, w) {
  // a comment is not an edited script: nothing to hold word for word
  if (!/^(Voice|On-screen text|Length):/m.test(text)) return [];
  const want = take(text, 'Voice').filter((x) => x !== 'none');
  const got = take(scriptOf(w).en, 'Voice').filter((x) => x !== 'none');
  const why = [];
  if (JSON.stringify(want) !== JSON.stringify(got)) why.push('the plan '
    + 'does not carry the voice lines of your script word for word');
  const shown = (t) => take(t, 'On-screen text').filter((x) =>
    x !== 'none');
  if (JSON.stringify(shown(text)) !== JSON.stringify(shown(
    scriptOf(w).en))) why.push('the plan does not carry the on-screen '
    + 'text of your script word for word');
  const len = take(text, 'Length')[0], made = take(scriptOf(w).en,
    'Length')[0];
  if (len && made && len !== made && /^\d/.test(len)) why.push(
    `the plan runs ${made}, not ${len}`);
  return why;
}

/** A video as its plan only: the script the client approves; nothing
 * is rendered and no picture is paid for. */
export async function scriptPiece(c, o, id, w, keep) {
  await keep(c, o, id, w);
  return { id, kind: w.kind, platform: w.platform, day: w.day,
    caption: w.caption, form: formOfWritten(w),
    ...(w.hashtags ? { hashtags: w.hashtags } : {}),
    hook: hookOf(w), files: [], standIn: false, script: scriptOf(w) };
}

// the month as planned: statics and carousels made whole, a video as
// its script only
async function month(k, c, o, n, at, firstDay, mix) {
  const { made, people, win } = await k.writeMonth(c, o, n, at, firstDay,
    mix);
  const pieces = await inParallel(made, PARALLEL, async (w, i) => {
    const id = `p${i + 1}`;
    // a video held at the wish check shows no script until it passed
    if (isFilm(w) && !w.unmade) return scriptPiece(c, o, id, w, k.keep);
    await k.keep(c, o, id, w);
    if (w.unmade) return { ...k.asPiece(id, w, { standIn: false },
      undefined), files: [], hook: hookOf(w) };
    const { got: r, failed } = await pieceMade(() => k.picture(c, o, id, w,
      people[i]));
    // it holds this piece alone: the others are made and shown
    if (failed) {
      return { ...k.asPiece(id, w, { standIn: false, files: [] }),
        design: { failed }, hook: hookOf(w) };
    }
    await k.samePicture(c, o, id);
    return { ...k.asPiece(id, w, r, undefined), hook: hookOf(w) };
  });
  return { pieces, win };
}

/** A silent seat, a refused key and a held ask are no failed try: they
 * go on as thrown, and the job runner's clock asks again. */
function notMade(e) {
  if (noTry(e)) throw e;
  return { ok: false, message: String(e.message) };
}

export function scriptSeams(k) {
  return {
    /** The month plan: statics and carousels made whole; a video as its
     * script only, nothing rendered and no picture paid for. */
    async makePlan(c, o, n, at, firstDay, mix) {
      try {
        const { pieces } = await month(k, c, o, n, at, firstDay, mix);
        return { ok: true, pieces };
      } catch (e) { return notMade(e); }
    },
    /** The set asked for whole is planned the same way: no door of the
     * order makes a video before its script is approved. */
    async makeSet(c, o, n, at, firstDay, mix) {
      try {
        const { pieces, win } = await month(k, c, o, n, at, firstDay, mix);
        return { ok: true, pieces, ...(win ? { winners: win } : {}) };
      } catch (e) { return notMade(e); }
    },
    /** A film held for its test take is made again when the take's
     * verdict on file says pass: how many takes there are then. */
    filmPassed: async (c, o, p) => passedTakes(k.dir(c, o), p.id),
    /** One video, from its approved script and no other. */
    makeVideo: (c, o, p, script) => k.forPiece(o, p.id, async () => {
      const w = k.written(c, o, p.id);
      if (!isFilm(w) || scriptOf(w).en !== script.en) throw new Error(
        `${p.id}: the video is asked for from a script that is not the `
        + 'approved plan');
      fileApproval(k.dir(c, o), p.id, w);
      const lost = heldKeptFilm(k.dir(c, o), k.jobOf(o), p.id);
      if (lost) return { ...p, film: lost };
      // written and signed, or refused, before anything is bought
      await k.brief(c, o, p, w);
      assertBriefed(k.dir(c, o), p.id, w);
      const r = await k.stillOf(c, o, p.id, w);
      const m = await k.madeFilm(c, o, p.id, w, r.bytes);
      // a render that needed the plan changed is not the approved video
      if (m.changed || scriptOf(m.w).en !== script.en) throw new Error(
        `${p.id}: the render needed a change to the approved script`);
      return { ...k.asPiece(p.id, m.w, r, m.film), day: p.day };
    }),
    /** The writer's own checks on the client's edit: the text through
     * the client-text gate, the writer revising the plan to it, then the
     * gate, the motion and script rules, and the plan against the text.
     * Nothing is kept unless every one passes. */
    async checkScript(c, o, p, text) {
      try {
        gateClientText(text, 'post-copy');
        const old = k.written(c, o, p.id);
        const b = await k.briefOf(c, o);
        const w = gateCopy(await k.door('social-revise', 'copywriter', c,
          o, async () => k.agents.revise(b,
            { ...old, caption: p.caption }, 'The client edited the video '
            + `script. Make the plan say exactly this, and change nothing `
            + `else:\n${text}`, k.catalogue)), languagesOf(b));
        const why = [...(await motionReasons(w, k.motion,
          await k.clientFiles(c, o))).map((x) => `motion: ${x}`),
        ...filmLanguageFaults(w, languagesOf(b)),
        ...strayArabic(w, languagesOf(b)),
        // an edit that claims what nothing holds is said, never cut away
        ...claimFaults(w, b.positioning, b),
        ...requiredScriptReasons(w.shape, w.adScript)
          .map((x) => `script: ${x}`), ...scriptFaults(text, w)];
        if (why.length) return { ok: false, reasons: why };
        await k.keep(c, o, p.id, w);
        return { ok: true, script: scriptOf(w) };
      } catch (e) {
        return { ok: false, reasons: [notMade(e).message] };
      }
    },
  };
}
