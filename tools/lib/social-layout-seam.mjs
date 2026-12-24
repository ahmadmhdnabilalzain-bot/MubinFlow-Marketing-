// The layout step's place in the social order: which posts go to the
// design agent, what goes back to the writer, and the call itself,
// behind the order's door (seat graphic-designer).
import fs from 'node:fs';
import path from 'node:path';
import { coverFaults } from './social-cover.mjs';
import { makeLayout, usesLayout } from './social-layout.mjs';
import { designFaults, sceneProblems } from './social-design-spec.mjs';
import { monitorFaults } from './social-monitors.mjs';
import { languagesOf, namesOf } from './social-languages.mjs';

const DESIGNED = new Set(['post', 'carousel']);

// marks a writer puts round a word to stress it would be drawn as they
// are: the designer stresses words, so they come off
const MARKS = /(\*\*|==|__|\*)(?=\S)(.+?)(?<=\S)\1/g;
const plainWords = (byLang) => Object.fromEntries(Object.entries(byLang)
  .map(([l, c]) => [l, c && typeof c === 'object' ? Object.fromEntries(
    Object.entries(c).map(([k, v]) => [k, typeof v === 'string'
      ? v.replace(MARKS, '$2') : v])) : c]));

/** A slide whose picture is named as a product screen shows that screen:
 * no photograph is ever made of it. */
// a client's own scene is the direction's too: carried, never written
const kept1 = (s, had) => had?.own ? { ...s, own: had.own,
  ...(had.monitors ? { monitors: had.monitors } : {}) } : s;

function slideOf({ picture, screen, monitors, people, ...words }) {
  const id = /^\s*(?:product|screen)\s*:\s*([\w-]+)/.exec(picture ?? '');
  return { ...plainWords(words), ...(id || screen ? { screen: id?.[1]
    ?? screen } : picture ? { picture,
    ...(monitors ? { monitors } : {}),
    ...(people ? { people } : {}) } : {}) };
}

/** A trend post's reply is kept as the post's second line. */
const withReply = (copy, reply) => Object.fromEntries(Object.entries(copy)
  .map(([l, c]) => [l, reply[l] && !c.body ? { ...c, body: reply[l] } : c]));

/** With a designer at work, the writer names no family: it gives the
 * words, and the piece is laid out for this order. */
export function leftToDesigner(w, had) {
  if (!w.design) return w;
  // only a post or a carousel is laid out: stray design is dropped
  if (!DESIGNED.has(w.kind)) return { ...w, design: undefined };
  // any old layout option would send the piece past the designer
  // `base` and `lock` are the direction's alone: a writer's are dropped,
  // and the kept piece's are carried over
  const { family: _f, trend, variants: _v, base: _b, lock: _l,
    ...design } = w.design;
  if (trend?.reply && design.copy) design.copy = withReply(design.copy,
    trend.reply);
  const kept = Object.fromEntries(['base', 'lock']
    .filter((k) => had?.[k]).map((k) => [k, had[k]]));
  return { ...w, design: { ...design, ...kept,
    ...(design.copy ? { copy: plainWords(design.copy) } : {}),
    ...(design.slides ? { slides: design.slides.map(({ own: _o, ...s }, i) =>
      kept1(slideOf(s), had?.slides?.[i])) } : {}) } };
}

/** Why a written post or carousel cannot go to the designer yet. */
export async function layoutReasons(w, languages = languagesOf(),
  screens = [], desktop = []) {
  const d = w.design;
  if (!d) return [`a ${w.kind} needs design.copy in ${
    namesOf(languages)}: our designer lays the words out`];
  const out = [];
  if (w.kind === 'carousel' && !d.slides) out.push('a carousel needs '
    + 'design.slides: the frames after its cover');
  out.push(...await designFaults(d, { languages }));
  out.push(...d.people ? sceneProblems(w.picture)
    : coverFaults(w.picture, screens));
  out.push(...monitorFaults(d.monitors, desktop));
  for (const [i, s] of (d.slides ?? []).entries()) {
    out.push(...monitorFaults(s.monitors, desktop, `slides[${i}].monitors`));
  }
  const filed = new Set(screens.map((s) => s.id));
  for (const s of d.slides ?? []) if (s.screen && !filed.has(s.screen)) {
    out.push(`no filed screen: ${s.screen}; choose one of ${
      [...filed].join(', ')}, or a scene`);
  }
  for (const s of d.slides ?? []) if (d.people && s.picture) out.push(
    ...sceneProblems(s.picture));
  return out;
}

/** `lay({ c, o, id, w, art, dir })`: designs the piece or throws with
 * the reasons; a piece with no design is never passed as a photo. */
export const layoutStep = ({ designer, door, briefOf, brandFor }) =>
  async ({ c, o, id, w, art, scenes, dir }) => {
    const brief = await briefOf(c, o);
    const r = await makeLayout({ id, w, art, scenes, dir, brief,
      brand: await brandFor(c, o), business: brief.business,
      designer: (a) => door('social-design', 'graphic-designer', c, o,
        () => designer(a)) });
    if (!r.ok) throw new Error(`${id}: the design was not drawn: ${
      r.reasons.join('; ')}`);
    return r;
  };

/** Every picture of a finished piece, for the seat that judges it. */
export const piecePictures = (dir, p) => (p.files ?? [`${p.id}.png`])
  .filter((f) => f.endsWith('.png')).map((f) => path.join(dir, f))
  .filter((f) => fs.existsSync(f));

export { usesLayout };
