// The craft of an effect shot (the CGI and effects pack in skills/
// media-generation, cgi-*.md): a shot of a generated film that shows an
// effect (a pour, steam, particles, cloth, an extended frame, a clean
// plate, a hero product) names the craft lines it used, by id, so a
// reviewer checks the shot against exactly those rules. A shot that
// asks for two effects at once, or for a result the effect cannot
// honestly show, is refused in words before any call. Free: no call,
// no file. The ids are the pack's own; tools/social-genfilm-craft.test
// .mjs fails when an id is not in the pack.

const re = (s) => new RegExp(`\\b(${s})\\b`, 'i');

/** One row for each kind of effect: how it is found in a scene and the
 * pack lines every shot of that kind starts from. */
export const EFFECTS = {
  pour: { find: re('pour(s|ing)?|splash(es|ing)?|ripples?|drips?|'
    + 'stream of (coffee|tea|water|oil|honey)'),
  lines: ['M2', 'M6', 'M9', 'S1', 'S2', 'S5', 'S6'] },
  steam: { find: re('steam|smoke|incense|bukhoor'),
    lines: ['M3', 'M6', 'S12', 'S13', 'S14', 'C1'] },
  particles: { find: re('particles?|sparkles?|dust|petals|confetti|motes|'
    + 'sparks'),
  lines: ['M6', 'S21', 'S22', 'S25', 'S26'] },
  cloth: { find: re('silk|scarf|curtains?|fabric|cloth|flag|drape(s|d)?'
    + '|abaya'),
  lines: ['M2', 'M6', 'S16', 'S17', 'S19'] },
  extension: { find: re('extend(s|ed|ing)?|extension|outpaint(ed)?|'
    + 'skyline|empty plot|wider frame'),
  lines: ['M14', 'C20', 'C21', 'C23', 'C24', 'C26'] },
  cleanPlate: { find: re('clean plate|empty (table|counter|surface|room)|'
    + 'remove(s|d)? the (cable|sign|poster|hoarding|object)'),
  lines: ['C14', 'C15', 'C17'] },
  impression: { find: re('render of|artist\\W?s impression|impression '
    + 'label|architect(ural)? render'),
  lines: ['M14', 'C26'] },
  hero: { find: re('hero shot|orbit|suspended|rim light(s|ing)?|'
    + 'floating (bottle|watch|ring|pack)'),
  lines: ['M11', 'P4', 'P5', 'P9', 'P17', 'P24'] },
};

/** Two of these in one shot double the faults and halve the time each
 * is on screen (M6). */
export const MOVING = ['pour', 'steam', 'particles', 'cloth'];

/** A result no effect may suggest (M13): before and after of a body,
 * a cure, a guaranteed outcome. */
const RESULT = re('before and after|before/after|guaranteed|cures?|'
  + 'whiten(s|ing|ed)?|results? in|lose weight|clinically');

/** `[kind]`: the effects a scene asks for, in the table's order. */
export function effectsIn(scene) {
  const text = String(scene ?? '');
  return Object.entries(EFFECTS).filter(([, e]) => e.find.test(text))
    .map(([kind]) => kind);
}

/** The craft a scene starts from: `null` when it asks for no effect,
 * else `{ effects, lines }`, the lines in the pack's order, once each.
 * `S7` (a splash), `S9` (condensation) and `S14` (haze) are added when
 * asked. */
export function craftOf(scene) {
  const effects = effectsIn(scene);
  if (!effects.length && !/\b(haze|mist)\b/i.test(String(scene))) {
    return null;
  }
  const text = String(scene);
  const lines = new Set(effects.flatMap((k) => EFFECTS[k].lines));
  if (/splash/i.test(text)) lines.add('S7');
  if (/condensation|beads|iced/i.test(text)) lines.add('S9');
  if (/\b(haze|mist)\b/i.test(text)) lines.add('S14');
  const key = (id) => [id[0], Number(id.slice(1))];
  const order = [...lines].sort((a, b) => {
    const [la, na] = key(a), [lb, nb] = key(b);
    return la === lb ? na - nb : la < lb ? -1 : 1;
  });
  return { effects, lines: order };
}

/** The reasons an effect scene cannot be sent, in words; [] when it
 * can. The line that is broken is named. */
export function craftRefusal(scene) {
  const out = [];
  const kinds = effectsIn(scene).filter((k) => MOVING.includes(k));
  if (kinds.length > 1) out.push('M6: a shot carries one effect, and the '
    + `scene holds ${kinds.join(' and ')}: keep the strongest, move the `
    + 'other to its own shot or plate');
  if (RESULT.test(String(scene ?? ''))) out.push('M13: an effect '
    + 'adds atmosphere and never shows or promises a result: take out '
    + 'the proof, the cure or the before and after');
  return out;
}
