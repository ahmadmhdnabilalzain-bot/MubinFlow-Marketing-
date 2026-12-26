// The people picture as a photographer's brief (LEDGER 4zi): what the
// writer of the prompt must put in, by kind of picture, and the words
// of the character sheet that every picture of one person refers to.
// The safety rules stay in the checks of social-people.mjs; the words
// here are a photographer's, not a disclaimer.

export const KINDS = {
  cinematic: 'A still from a well-shot film: a cinema camera, a 50 mm lens '
    + 'at T2, one motivated source with real contrast and fall-off, the '
    + 'face close enough to read the skin, colour as the light gives it.',
  phone: 'Caught on a phone: the front camera, close and wide, slightly '
    + 'off level, the arm out of frame, hard mixed light, deep focus, '
    + 'mild noise.',
  documentary: 'A documentary office picture: a photographer in the room, '
    + 'a 35 mm lens about two metres away, f/2.8, window or desk light, '
    + 'something in the foreground partly in the way, light grain.',
  portrait: 'A portrait: an 85 mm lens, one window as the only source, '
    + 'the person still but not posed, their own room behind them.',
};

export const kindOfPicture = (scene) =>
  /selfie|(front|phone) camera|to (the )?camera/i.test(scene) ? 'phone'
    : /\bportrait\b|headshot/i.test(scene) ? 'portrait'
      : /documentary|reportage/i.test(scene) ? 'documentary' : 'cinematic';

export const BRIEF = [
  'Write it as a director of photography\'s brief, in plain sentences, '
    + 'no longer than the picture needs. The person must be a living human '
    + 'under this light:',
  '- skin exactly as this age and this light would show it: the age must '
    + 'read true; say no list of flaws, no shine or wrinkles laid on; the '
    + 'natural small asymmetry of a real face;',
  '- living eyes with one believable catchlight, focused on something; '
    + 'hair in strands with an uneven edge; hands with veins, knuckles and '
    + 'nails; weight and tension in the body; cloth that folds;',
  '- one named light source, its direction, contrast and fall-off;',
  '- an ordinary, particular person of the UAE\'s people, no costume; no '
    + 'two dressed alike; caught in the middle of doing something;',
  '- say how far apart the people are and what they are to each other '
    + '(colleagues at work, a client across a table), so it reads so;',
  '- vary the set dressing to the trade; never loose blank paper as filler, '
    + 'no object twice; no keys or other clutter the scene does not name;',
  '- a used place with the small disorder of a working day; paper and '
    + 'screens at an angle or soft, never readable;',
  '- the mood the scene asks: a smile, a laugh, talk, listening, '
    + 'concentration; never tired and grave by default;',
  '- no drink that could be taken for alcohol (no wine, no amber drink, no '
    + 'heavy tumbler): water, coffee, or tea in a small clear glass on a '
    + 'saucer, or no drink at all;',
  '- no signs, no invented business names, no landmark skyline, and no '
    + 'paper or screen near enough to be read;',
  '- the lens, aperture and distance; natural depth and fine grain. Never '
    + 'name a camera brand.',
].join('\n');

/** The writer's task for one people picture. */
// Each maker's own words for skin (video-muse, picture-* maker pages):
// Meta says long skin lists and grain do not work; Flux already etches.
const DIALECT = {
  muse_image_2: 'For this model: do not list skin details or grain. Say '
    + 'instead where the light clips on cheeks and hands and where shadow '
    + 'keeps broad shapes, and what people do.',
  flux_3_1: 'For this model: name the medium first, say natural skin only '
    + '(no pore lists), no "no ..." sentences.',
};

export const writeTask = (prompt, scene = prompt, model) => 'Write the '
  + 'full prompt of one picture with people in it. Answer with the prompt '
  + `only.\n\n${BRIEF}\n${DIALECT[model] ? `${DIALECT[model]}\n` : ''}Kind of `
  + `picture. ${KINDS[kindOfPicture(scene)]}\n\nThe picture asked for:\n${
    prompt}`;

/** The words of a retake: the judge's own, then the changes by turn. */
export const changeTask = (task, prompt, words) => `${task}\n\n--- the `
  + `picture made from this prompt looked generated ---\n${prompt}\n\n`
  + `--- change, in the judge's words ---\n${words}\n\nAnswer with the `
  + 'whole corrected prompt only.';

/** A take under a ruling: the manager's words, to be done, and, where a
 * take was refused, that the attached picture is it, what was wrong with it
 * and its prompt. */
export const ruledTask = (task, words, refused) => `${task}\n\n--- the `
  + `manager ruled: do this ---\n${words}${refused ? '\n\n--- the attached '
    + 'picture was refused, never repeat it; what was wrong ---\n'
    + `${refused.why}\n\n--- the prompt it was made from ---\n${
      refused.prompt}` : ''}\n\nAnswer with the whole prompt only.`;

const oneLine = (text) => unbanned(text).replace(/\s+/g, ' ').trim();

/** `{ task, uploads, files, lines }` of a take under a ruling. The writer
 * of the prompt is shown the refused picture (`files`). The image model is
 * given it only beside other references, and then its prompt names it the
 * refused one and says what to change (`lines`): alone or unnamed it could
 * be drawn again. */
export function ruledTake(task, uploads, words, refused) {
  const beside = Boolean(refused && uploads.length);
  return { task: ruledTask(task, words, refused),
    uploads: beside ? [...uploads, { label: 'refused-take',
      bytes: refused.bytes }] : uploads,
    files: refused ? [{ name: 'refused-picture.png',
      bytes: refused.bytes }] : [],
    lines: beside ? [oneLine('The last reference picture is the refused '
      + 'one, to be changed as follows, never a likeness to copy: '
      + `${words}. Wrong in it: ${refused.why}`)] : [] };
}

export const momentTask = (task, prompt) => `${task}\n\n--- this moment `
  + `never looked photographed ---\n${prompt}\n\nTake another moment of `
  + 'the same scene: another action, another angle, another distance. '
  + 'Answer with the whole new prompt only.';

export const FACELESS = 'No face is shown anywhere: hands at work, a view '
  + 'from behind over the shoulder, or the place itself with the trace of '
  + 'the work just done.';

// Words that bring gloss, unasked camera moves or mannequins (realism
// research, 22 Dec 2026): never in a sent prompt.
const BANNED = new RegExp('\\b(perfect|flawless|beautiful|stunning|'
  + 'masterpiece|8k|4k|hyper-?realistic|ultra-?detailed|porcelain|radiant|'
  + 'glowing|beauty light|mannequin|placeholder)\\b', 'gi');

/** The prompt without the banned words. */
export const unbanned = (prompt) => prompt.replace(BANNED, '')
  .replace(/  +/g, ' ').replace(/ ([,.;])/g, '$1');
