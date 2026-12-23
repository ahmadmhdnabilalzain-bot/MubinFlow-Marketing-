// The script-first doors of the social order (LEDGER 4xa): the month
// plan with every video's full script (length, scene, voice line,
// on-screen text) and no video made; one video made only from its
// approved script; and the writer's own checks on a script the client
// edited. Built over the closure of socialSeams (social-order-seams.mjs),
// so the same writer, vetting, pictures and film maker are used, and the
// plan trace of the made film is held against the same plan the client
// approved. With these present the worker service never calls makeSet.
import fs from 'node:fs';
import path from 'node:path';
import { isFilm, motionReasons } from './social-film.mjs';
import { gateCopy } from './social-order-text.mjs';
import { filmLanguageFaults, languagesOf, strayArabic }
  from './social-languages.mjs';
import { gateClientText } from './owner-terms-gate.mjs';
import { requiredScriptReasons }
  from '../../packages/engine/src/marketing/ad-script.ts';
import { inParallel } from './parallel.mjs';
import { formOfWritten, PARALLEL } from './social-order-form.mjs';
import { filesText } from './social-motion-files.mjs';
import { motionWords, takes } from './social-script-words.mjs';
import { approvedAs, fileApproval } from './social-script-approval.mjs';
import { assertFiles, HeldPiece, heldWords, missingFiles, release,
  setAside } from './social-held.mjs';
import { claimFaults } from './social-positioning.mjs';

const none = (x) => x === undefined || x === '' ? 'none' : x;

function filmLines(film) {
  const shots = takes(film);
  const long = film.seconds ?? shots.reduce((n, s) =>
    n + (s.seconds ?? 0), 0);
  return [`Length: ${long} seconds`, ...shots.flatMap((s, i) => [
    `Shot ${i + 1}${s.seconds ? ` (${s.seconds} seconds)` : ''}: ${s.scene}`,
    `Voice: ${none(s.line)}`, `On-screen text: ${none(s.text)}`]),
  ...(film.dub ? [`Dubbed into: ${film.dub}`] : [])];
}

function motionLines(m) {
  const { family, component, ...rest } = m;
  const words = motionWords(rest);
  return ['Length: set by the motion template',
    `Scene: ${component ?? 'motion'} (${family ?? 'motion'})`,
    'Voice: none', ...(words.length ? words : ['none']).map(
      (w) => `On-screen text: ${w}`)];
}

// a post's or carousel's words, for an order that reads them first
function wordsScript(w) {
  const frames = [['Cover', w.design?.copy],
    ...(w.design?.slides ?? []).map((s, i) => [`Slide ${i + 2}`, s])];
  const lines = [w.campaign?.idea ? `Idea: ${w.campaign.idea}` : null,
    ...['en', 'ar'].flatMap((l) => [...frames.map(([at, f]) => {
      const said = ['kicker', 'headline', 'body', 'cta']
        .map((k) => f?.[l]?.[k]).filter(Boolean).join(' / ');
      return said ? `${at} (${l}): ${said}` : null;
    }), w.caption?.[l] ? `Caption (${l}): ${w.caption[l]}` : null])];
  const text = lines.filter(Boolean).join('\n');
  return { en: text, ar: text };
}

/** The script a client reads and may edit, from a written video: the
 * length, then each scene, voice line and on-screen text. */
export function scriptOf(w) {
  if (!isFilm(w)) return wordsScript(w);
  const lines = w.film ? filmLines(w.film) : motionLines(w.motion ?? {});
  if (w.shape) lines.push(`Shape: ${w.shape}`);
  const text = lines.join('\n');
  return { en: text, ar: text };
}

/** Whether a film's words and scenes stayed as they were; a piece that
 * is no film has no script to keep. */
export const sameScript = (old, w, wordsFirst = false) => (!isFilm(old)
  && !wordsFirst) || scriptOf(old).en === scriptOf(w).en;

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

/** The lines the client typed that the post's words do not carry. */
function typedFaults(text, w) {
  const made = new Set(scriptOf(w).en.split('\n').map((x) => x.trim()));
  const gone = text.split('\n').map((x) => x.trim())
    .filter((x) => x && !made.has(x));
  return gone.map((x) => `the post does not carry your line word for `
    + `word: ${x}`);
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

// one piece of the plan: a video as its script only
async function planned(k, c, o, w, id, person) {
  // approved words that lost their picture are drawn, not asked again
  const first = isFilm(w) || ((await k.briefOf(c, o)).wordsFirst
    && !approvedAs(k.dir(c, o), id, w));
  if (first) return scriptPiece(c, o, id, w, k.keep);
  await k.keep(c, o, id, w);
  const r = await k.picture(c, o, id, w, person);
  const made = assertFiles(k.dir(c, o), id, w, k.asPiece(id, w, r,
    undefined), r.why);
  await k.samePicture(c, o, id);
  return { ...made, hook: hookOf(w) };
}

/** A piece that cannot go on is set aside alone; the rest go on. */
export async function orSetAside(dir, make) {
  try { return await make(); } catch (e) {
    if (!(e instanceof HeldPiece)) throw e;
    return setAside(dir, e);
  }
}

// the maker's "nothing real" is a held piece, not a fault of the order
async function pictureFor(k, c, o, id, w) {
  try { return await k.pictured(c, o, id, w); } catch (e) {
    if (!/^no real picture was made/.test(e.message)) throw e;
    throw Object.assign(new HeldPiece(id, w, [e.message]), { noFile: true });
  }
}

async function drawn(k, c, o, p, w, script) {
  const r = await pictureFor(k, c, o, p.id, w);
  await k.samePicture(c, o, p.id);
  const m = await k.madeFilm(c, o, p.id, w, r.bytes);
  // a render that needed the plan changed is not the approved video
  if (m.changed || scriptOf(m.w).en !== script.en) throw new Error(
    `${p.id}: the render needed a change to the approved script`);
  const made = assertFiles(k.dir(c, o), p.id, m.w,
    k.asPiece(p.id, m.w, r, m.film), r.why);
  return { ...made, day: p.day };
}

// the month as planned: statics and carousels made whole
async function month(k, c, o, n, at, firstDay, mix) {
  const { made, people, win } = await k.writeMonth(c, o, n, at, firstDay,
    mix);
  const pieces = await inParallel(made, PARALLEL, (w, i) => orSetAside(
    k.dir(c, o), () => planned(k, c, o, w, `p${i + 1}`, people[i])));
  return { pieces, win };
}

export function scriptSeams(k) {
  return {
    /** The month plan: statics and carousels made whole; a video as its
     * script only, nothing rendered and no picture paid for. */
    async makePlan(c, o, n, at, firstDay, mix) {
      try {
        const { pieces } = await month(k, c, o, n, at, firstDay, mix);
        return { ok: true, pieces };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    /** The set asked for whole is planned the same way: no door of the
     * order makes a video before its script is approved. */
    async makeSet(c, o, n, at, firstDay, mix) {
      try {
        const { pieces, win } = await month(k, c, o, n, at, firstDay, mix);
        return { ok: true, pieces, ...(win ? { winners: win } : {}) };
      } catch (e) { return { ok: false, message: String(e.message) }; }
    },
    /** The piece's files that are not on disk: asked before the client
     * is shown anything. Its words are set aside with it. */
    async missing(c, o, p) {
      const dir = k.dir(c, o);
      const gone = missingFiles(dir, p.id, p.files);
      if (gone.length && fs.existsSync(path.join(dir, `${p.id}.json`))) {
        setAside(dir, new HeldPiece(p.id, k.written(c, o, p.id),
          [`no file on disk: ${gone.join(', ')}`]));
      }
      return gone;
    },
    /** A held piece taken up again, alone: nothing when its words still
     * claim what nothing on file holds. */
    async retake(c, o, p, releasedBy) {
      const dir = k.dir(c, o);
      if (!fs.existsSync(path.join(dir, `${p.id}.held.json`))) return;
      const { left: _l, ...w } = heldWords(dir, p.id);
      // a person of our team answers for the buyer check, by name
      if (releasedBy && w.buyerHeld) {
        delete w.buyerHeld;
        w.releasedBy = releasedBy;
      }
      const got = await orSetAside(dir, () => k.forPiece(o, p.id,
        () => planned(k, c, o, { ...w, left: _l }, p.id)));
      if (got.blocked) return undefined;
      release(dir, p.id);
      return got;
    },
    /** One video, from its approved script and no other. A step that
     * gives no picture holds the piece, with its reason, for the team. */
    makeVideo: (c, o, p, script) => k.forPiece(o, p.id, async () => {
      const w = k.written(c, o, p.id);
      const read = isFilm(w) || (await k.briefOf(c, o)).wordsFirst;
      if (!read || scriptOf(w).en !== script.en) throw new Error(
        `${p.id}: the video is asked for from a script that is not the `
        + 'approved plan');
      fileApproval(k.dir(c, o), p.id, w);
      return orSetAside(k.dir(c, o), () => drawn(k, c, o, p, w, script));
    }),
    /** The writer's own checks on the client's edit: the text through
     * the client-text gate, the writer revising the plan to it, then the
     * gate, the motion and script rules, and the plan against the text.
     * Nothing is kept unless every one passes. */
    async checkScript(c, o, p, text, edit = false) {
      try {
        gateClientText(text, 'post-copy');
        const old = k.written(c, o, p.id);
        const b = await k.briefOf(c, o);
        // a post the client typed out stands as they typed it
        const typed = edit && b.wordsFirst && !isFilm(old);
        const w = gateCopy(await k.door('social-revise', 'copywriter', c,
          o, async () => k.agents.revise(b,
            { ...old, caption: p.caption }, 'The client edited the '
            + `${isFilm(old) ? 'video script' : "post's words"}. Make the `
            + 'plan say exactly this, and change nothing '
            + `else:\n${text}`, `${k.catalogue ?? ''}${filesText(
              await k.clientFiles(c, o))}` || undefined)), languagesOf(b));
        const why = [...(await motionReasons(w, k.motion,
          await k.clientFiles(c, o))).map((x) => `motion: ${x}`),
        ...filmLanguageFaults(w, languagesOf(b)),
        ...strayArabic(w, languagesOf(b)),
        // an edit that claims what nothing holds is said, never cut away
        ...claimFaults(w, b.positioning, b),
        ...requiredScriptReasons(w.shape, w.adScript)
          .map((x) => `script: ${x}`), ...scriptFaults(text, w),
        ...(typed ? typedFaults(text, w) : [])];
        if (why.length) return { ok: false, reasons: why };
        await k.keep(c, o, p.id, w, { typed: true });
        // nothing of ours may rewrite it on the way to being kept
        const lost = typed ? typedFaults(text, w) : [];
        if (lost.length) {
          fs.writeFileSync(path.join(k.dir(c, o), `${p.id}.json`),
            JSON.stringify(old));
          return { ok: false, reasons: lost };
        }
        return { ok: true, script: scriptOf(w), caption: w.caption,
          hashtags: w.hashtags ?? [], hook: hookOf(w) };
      } catch (e) { return { ok: false, reasons: [String(e.message)] }; }
    },
  };
}
