// The script of a story film before any clip is paid for: ideas with the
// buyer's seat, a shot-by-shot script through the loop, checks, then the
// buyer's reading. Every value of a client comes from its order: profile
// facts, the chosen idea and what the writer casts for it. The owner
// approves the script before the film is made.
import { adultsOnly, MIN_AGE } from './people-age.mjs';
import { buyerFaults, buyerReader } from './social-buyer.mjs';
import { drinkFault } from './scene-drink.mjs';
import { ideaChooser } from './social-ideas-first.mjs';
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { settle, talkProblems } from './talks.mjs';
import { askerCheck, bossTalk, nextTalkId, verdictOf }
  from './talk-seat.mjs';
import { dataOf, FORM } from './talk-say.mjs';

const says = (brief) => Object.values(brief.facts ?? {}).flat()
  .filter((f) => f?.say);
const digits = (text) => String(text).match(/\b\d+\b/g) ?? [];

/** What the film must be held to, read from the order's own brief. */
export function filmOrder(brief, { seconds = [20, 30] } = {}) {
  const facts = says(brief);
  const all = [brief.offer, ...facts.map((f) => f.say)].join(' ');
  return { business: brief.business, seconds,
    name: String(brief.business).split(/ [-–|] /)[0],
    offer: brief.offer,
    buyer: brief.positioning?.buyer?.say ?? '',
    facts: facts.filter((f) => !/\.png$/.test(f.source ?? ''))
      .map((f) => f.say),
    screens: facts.filter((f) => /\.(png|jpe?g|webp)$/.test(f.source ?? '')),
    figures: new Set(digits(all)),
    cta: brief.cta ?? /\b(Book|Request|Order|Visit|Call) (a |an |us )?\w+/
      .exec(all)?.[0] ?? '',
    never: brief.mustNotSay ?? [], rules: brief.claimRules ?? [],
    drink: brief.allowsDrink === true };
}

// the words a viewer reads and the screens we lay ourselves
const SCREENS = 'One thought a shot. "text" is what is printed over the '
  + 'picture: at most eight words, often none. Words on a phone go in '
  + '"phone", one line each ("- " marks a line being deleted), never in '
  + '"text" or "still": we lay them on the screen ourselves, so where a '
  + 'screen is read the "still" shows it plain, pale, blank, facing the '
  + 'camera, large and uncovered, with the finger that acts on it. A work '
  + 'message outside work hours has a true, dated reason. "happens" and '
  + '"heard" say the shot to the client in at most ten words each, and '
  + '"camera" how it moves; "audience" and "feeling" say in plain words who '
  + 'it is for and what it should make them feel. ';

const productShot = (f) => (f.screens.length ? 'One product shot of 3 to 4 '
  + 'seconds: the real screen on a monitor in the room, the camera pushing '
  + 'in to the part that matters. Its "screen" is one of these files and its '
  + '"still" the person at a desk with that monitor, blank: '
  + `${f.screens.map((s) => `${s.source} (${s.say})`).join('; ')}. A small `
  + '"label" says it is example data. '
  : 'There is no real screen on file: set "screen" to "". ');

/** The writer's rules for this order. */
export const rulesOf = (f) => 'Write the shooting script of one vertical '
  + `cinematic reel of ${f.seconds.join(' to ')} seconds, in English, for `
  + `${f.business}. Buyer: ${f.buyer}. A film, not an advert: real places `
  + 'of the UAE at real hours, light that tells the time, very few words, '
  + 'sound carries the story. One recurring sight or sound from the chosen '
  + 'idea is the motif, and its absence at the end is the ending. One main '
  + 'person throughout, an ordinary adult of this trade, modest dress, few '
  + 'others. Vary shot sizes and angles, cut on action. Nobody talks to the '
  + 'camera. No bunch of keys, no drama with a phone call. Each shot 2 to 5 '
  + 'seconds, 6 to 9 shots. Every filmed shot shows the person or their '
  + `hand. ${productShot(f)}${SCREENS}${f.drink ? '' : 'No drink that could '
    + 'be taken for alcohol. '}The last shot says one short line, then `
  + `"${f.name}"${f.cta ? ` and "${f.cta}"` : ''}. No readable `
  + 'text in a generated picture. No price, no compliance claim, and no '
  + `figure that is not in the facts. Never say: ${f.never.join('; ')}. `
  + `${f.rules.join(' ')} Answer one JSON object only: {"title":"","motif":"",`
  + '"person":{"who":"a short description","sex":"woman or man","age":0},'
  + '"audience":"","feeling":"","cta":"",'
  + '"shots":[{"seconds":3,"hour":"","place":"","size":"",'
  + '"angle":"","action":"","sound":"","motif":true,"words":"","text":"",'
  + '"phone":"","label":"","happens":"","heard":"","camera":"","screen":"",'
  + '"still":"one full photographic '
  + 'prompt of the first frame"}],"caption":""}.';

const count = (t) => String(t ?? '').split(/\s+/).filter(Boolean).length;

/** What a script must hold for this order; [] when it does. */
export function scriptChecks(s, f) {
  const shots = s?.shots ?? [];
  if (!shots.length) return ['no shots'];
  const total = shots.reduce((n, x) => n + Number(x.seconds || 0), 0);
  const all = shots.flatMap((x) => [x.words, x.text, x.phone]).concat(
    s.caption).filter(Boolean).join(' ');
  const drink = !f.drink && drinkFault(shots.map((x) => `${x.still}`)
    .join('. '));
  const seen = shots.map((x) => `${x.action} ${x.still}`).join(' ');
  const screens = shots.filter((x) => x.screen);
  const untimed = all.replace(/\b\d{1,2}(:\d\d)? ?[ap]\.?m\.?|\b\d\d:\d\d\b/gi,
    '');
  const [low, high] = f.seconds;
  const end = `${shots.at(-1).text} ${shots.at(-1).words}`;
  return [
    (total < low || total > high) && `runs ${total} s, not ${low} to ${high}`,
    (shots.length < 6 || shots.length > 9) && `${shots.length} shots`,
    shots.some((x) => x.seconds < 2 || x.seconds > 5)
      && 'a shot is under 2 s or over 5 s',
    f.screens.length && (screens.length !== 1 || screens[0].seconds > 4
      || !f.screens.some((x) => x.source === screens[0].screen))
      && 'the product shows once, up to 4 s, on a filed screen',
    !f.screens.length && screens.length && 'there is no filed screen',
    /app ?store|\bAED\b|\bdirhams?\b|%|compliant|certified/i.test(all)
      && 'a store, a price or a claim we may not say',
    digits(untimed).some((n) => !f.figures.has(n))
      && 'a figure that is not filed',
    f.cta && !end.toLowerCase().includes(f.cta.toLowerCase())
      && `the last shot does not say ${f.cta}`,
    f.name && !end.includes(f.name) && `the last shot does not name ${f.name}`,
    shots.some((x, i) => count(x.text) > (i === shots.length - 1 ? 10 : 8))
      && 'a shot prints more than eight words',
    drink && `a drink that reads as alcohol: ${drink}`,
    (!s.motif || shots.filter((x) => x.motif).length < 3)
      && 'there is no motif in three shots',
    shots.at(-1).motif && 'the motif is still there at the end',
    !(s.person?.who && Number.isInteger(s.person.age)
      && s.person.age >= MIN_AGE && /^(woman|man)$/.test(s.person.sex))
      && 'no adult person is cast',
    shots.some((x) => !x.still) && 'a shot has no first frame',
    shots.some((x) => !x.happens || !x.heard)
      && 'a shot lacks a short line of what happens and what is heard',
    /\b(bunch of|car|vehicle) keys\b/i.test(seen) && 'keys, a cliche',
  ].filter(Boolean);
}

const read = (text) => JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]);

// a caller on an order names each call's step and role by `door`
const bare = (_step, _role, fn) => fn();

/** The buyer's reading of a script, as of any piece. */
export const readScript = ({ ask, brief, script, door = bare }) => door(
  'social-script-read', 'creative-director', () => buyerReader(ask)({
  positioning: brief.positioning, w: { picture: script.shots[0].action,
    film: { shots: script.shots.map((x) => ({ scene: `${x.hour}, ${
      x.place}: ${x.action}. Sound: ${x.sound}`,
    line: [x.words, x.text].filter(Boolean).join(' / ') })) },
    caption: { en: script.caption } } }));

/** `ask` the seat, `write(task)` the loop's text, `onFile` an idea filed
 * to start from, if any. Returns { ideas, script, reading, base }. */
export async function writeFilmScript({ ask, write, brief, onFile,
  door = bare, kept = {} }) {
  const f = filmOrder(brief);
  let ideas;
  const chosen = await ideaChooser(ask)({ brief, kind: 'cinematic reel of '
    + `${f.seconds.join(' to ')} seconds, one story in shots`,
  opening: false, used: [], request: onFile && 'Start from this filed idea; '
    + `better it if you can: "${onFile}".`, door,
  onChoice: (x) => { ideas = x; }, ...kept });
  const base = `${chosen}\n<facts>${JSON.stringify(f.facts)}</facts>`;
  let script, why = [];
  for (let n = 0; n < 3; n += 1) {
    const again = why.length ? `\n\nTurned away: ${why.join('; ')}. Before: ${
      JSON.stringify(script)}` : '';
    script = read(await write(`${rulesOf(f)}\n\n${base}${again}`));
    why = scriptChecks(script, f);
    if (!why.length) break;
  }
  if (why.length) throw new Error(`the script was not accepted: ${why}`);
  for (const x of script.shots) adultsOnly(x.still ?? '');
  const reading = await readScript({ ask, brief, script, door });
  return { ideas, script, reading, base };
}

const WRITER = 'copywriter';
const DIRECTOR = 'creative-director';

const seatSay = (ask, door) => (role, step, task) => door(
  `social-script-${step}`, role, async () => (await ask({ channel: 'film-seats',
    step: 'review', model: loopModels(loopConfig()).draft, system: '',
    files: [], task })).text);

const HEARD = 'Your mend could not be taken: ';
const ANSWER = 'Answer the director in a line or two, in your own words: '
  + 'what you do now.';

/** The writer's mend on `asks`, taken only where it keeps the rules;
 * [] when taken, else what it broke. */
async function mendOnce({ ask, write, brief, got, door }, asks) {
  const f = filmOrder(brief);
  const task = `${rulesOf(f)}\n\n${got.base}\n\nThe buyer read this `
    + `script: ${JSON.stringify(got.script)}\nMend exactly this and keep `
    + `the rest: ${[asks, ...buyerFaults(got.reading)].join('; ')}`;
  const script = read(await write(task));
  const why = scriptChecks(script, f);
  if (why.length) return why;
  // read before it is taken: a reading that fails changes nothing
  const reading = await readScript({ ask, brief, script, door });
  delete got.mendRefused;
  got.first ??= got.script;
  got.firstReading ??= got.reading;
  got.script = script;
  got.reading = reading;
  return [];
}

// one mend on what the director still asks; a mend that breaks a rule is
// an event, which the writer hears and answers
async function mended(a, say, asks) {
  const why = await mendOnce(a, asks);
  // a mended script is work handed over, not words of the writer's
  if (!why.length) {
    return { event: `Mended script: ${JSON.stringify(a.got.script)}` };
  }
  a.got.mendRefused = why;
  const event = `The mend broke ${why.join('; ')}`;
  return { event, words: await say(WRITER, 'answer',
    `${HEARD}${event}\nThe director asked: ${asks}\n${ANSWER}`) };
}

/** The writer's one try at what was ruled: the script changes only where
 * the mend keeps the rules and the director, who asked, takes it. A no
 * is final: nothing more is bought. */
async function ruledOn(a, say, ruling, talk) {
  const { got } = a;
  if (got.askerNo) return;
  const { script, reading, mendRefused: turned } = got;
  const why = await mendOnce(a, 'the manager ruled, and the ruling is '
    + `final: ${ruling}${turned ? `\nTurned away: ${turned.join('; ')}.`
      : ''}`);
  if (why.length) {
    got.mendRefused = why;
    throw new Error(`film-script ruling not carried out: the mend broke ${
      why.join('; ')}: the script is held`);
  }
  let taken;
  try {
    taken = await askerCheck(talk, (task) => say(DIRECTOR, 'confirm', task),
      { script: got.script });
    got.askerNo = !taken;
  } finally {
    if (!taken) Object.assign(got, { script, reading });
  }
}

/** The director's reading: the buyer's faults where the buyer read it,
 * else the director's own call. */
async function directorReads(got, say) {
  if (!got.reading) {
    return verdictOf(await say(DIRECTOR, 'confirm', `${FORM.confirm}\n`
      + dataOf({ script: got.script })));
  }
  const faults = buyerFaults(got.reading);
  return { settled: !faults.length, words: faults.join('; ')
    || `Taken: ${got.reading.offered || 'the script stands'}` };
}

/** Why the script's talk still holds the frames and the page. */
export const scriptHolds = (got) => [
  ...(got?.unread ? ['the script as it stands has not been talked over'] : []),
  ...talkProblems(got?.talks)];

/** The creative director reads as the buyer and the copywriter mends,
 * until the director says it is settled (the film-seats talk). Kept in
 * `got.talks`; `save()` files `got` after each move. */
export async function settleScript(a) {
  const { got, door = bare, save } = a;
  got.talks ??= [];
  const say = seatSay(a.ask, door);
  const boss = bossTalk(say);
  const run = { ...a, door };
  const t = await settle(got.talks, { id: nextTalkId(got.talks,
    'film-script'), channel: 'film-seats', opener: DIRECTOR,
  answerer: WRITER, about: 'Read the script as its buyer',
  answer: JSON.stringify(got.script), save,
  read: () => directorReads(got, say),
  again: (asks) => mended(run, say, asks),
  // a ruling is met by a new script that keeps the rules, or not at all
  act: onNewWork(() => got.script, (order, t) => ruledOn(run, say, order, t)),
  ...boss });
  if (t.state === 'confirmed' && got.unread) {
    delete got.unread;
    await save?.();
  }
  return got;
}

/** A reviewer's changes, written by the writer and held to the same
 * checks, then read by the buyer's seat again. */
export async function reviseScript({ ask, write, brief, got, notes,
  door }) {
  const f = filmOrder(brief);
  let script = got.script, why = [];
  for (let n = 0; n < 3; n += 1) {
    script = read(await write(`${rulesOf(f)}\n\n${got.base}\n\nThe script `
      + `now: ${JSON.stringify(script)}\nChange exactly this and keep the `
      + `rest (story, places, light, sound): ${notes}${why.length
        ? `\nTurned away: ${why.join('; ')}.` : ''}`));
    why = scriptChecks(script, f);
    if (!why.length) break;
  }
  if (why.length) throw new Error(`the revision was not accepted: ${why}`);
  // the same person, unless the writer recast them
  const was = got.script.person;
  if (was.sex === script.person.sex && was.age === script.person.age) {
    script.person = { ...script.person, id: was.id };
  }
  for (const x of script.shots) adultsOnly(x.still ?? '');
  const reading = await readScript({ ask, brief, script, door });
  return { ...got, script, reading, before: got.script, unread: true };
}

/** Each printed figure names the filed fact it comes from, as its group
 * and place in the client's brief, with the source; none, no figure. */
export function citeFigures(script, brief) {
  const filed = Object.entries(brief.facts ?? {}).flatMap(([g, list]) =>
    [list].flat().map((x, i) => ({ id: `${g}[${i}]`, ...x })));
  for (const shot of script.shots) {
    const nums = digits(String(shot.text ?? '')
      .replace(/\b\d\d:\d\d\b/g, ''));
    if (!nums.length) continue;
    const row = new RegExp(nums.join('\\D{1,6}'));
    const hit = filed.find((x) => row.test(x.say ?? ''));
    if (!hit) throw new Error(`no filed fact says ${nums.join(', ')}`);
    shot.fact = `${hit.id} (${hit.source})`;
  }
  return script;
}
